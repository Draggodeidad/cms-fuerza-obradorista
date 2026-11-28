import { MAX_UPLOAD_BYTES } from '@fo/shared/limits';
import { imageMimeTypeSchema, type ImageMimeType } from '@fo/shared/media';
import { AppError } from '../../http/errors';

interface Dimensions {
  width: number;
  height: number;
}
const ascii = (bytes: Uint8Array, start: number, length: number) =>
  String.fromCharCode(...bytes.subarray(start, start + length));

function avifBrand(bytes: Uint8Array, view: DataView): boolean {
  if (bytes.length < 16 || ascii(bytes, 4, 4) !== 'ftyp') return false;
  const size = view.getUint32(0);
  if (size < 16 || size > bytes.length || size % 4 !== 0) return false;
  for (let offset = 8; offset < size; offset += 4) {
    if (offset === 12) continue; // minor_version is not a brand.
    if (['avif', 'avis'].includes(ascii(bytes, offset, 4))) return true;
  }
  return false;
}

function sniff(bytes: Uint8Array, view: DataView): ImageMimeType | null {
  if (
    bytes.length >= 33 &&
    view.getUint32(8) === 13 &&
    [137, 80, 78, 71, 13, 10, 26, 10].every((b, i) => bytes[i] === b) &&
    ascii(bytes, 12, 4) === 'IHDR'
  )
    return 'image/png';
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  )
    return 'image/jpeg';
  if (
    bytes.length >= 20 &&
    ascii(bytes, 0, 4) === 'RIFF' &&
    ascii(bytes, 8, 4) === 'WEBP' &&
    ['VP8 ', 'VP8L', 'VP8X'].includes(ascii(bytes, 12, 4))
  )
    return 'image/webp';
  if (avifBrand(bytes, view)) return 'image/avif';
  return null;
}

function jpegDimensions(bytes: Uint8Array, view: DataView): Dimensions | null {
  let offset = 2;
  const startOfFrame = [
    0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce,
    0xcf,
  ];
  while (offset + 4 <= bytes.length) {
    if (bytes[offset++] !== 0xff) return null;
    while (bytes[offset] === 0xff) offset++;
    const marker = bytes[offset++];
    if (marker === 0x01) continue;
    if (
      marker === undefined ||
      marker < 0xc0 ||
      (marker >= 0xd0 && marker <= 0xda)
    )
      return null;
    if (offset + 2 > bytes.length) return null;
    const length = view.getUint16(offset);
    if (length < 2 || offset + length > bytes.length) return null;
    if (startOfFrame.includes(marker)) {
      if (length < 11) return null;
      const components = bytes[offset + 7]!;
      const precision = bytes[offset + 2]!;
      const lossless = [0xc3, 0xc7, 0xcb, 0xcf].includes(marker);
      if (components === 0 || length !== 8 + 3 * components) return null;
      if (
        lossless
          ? precision < 2 || precision > 16
          : marker === 0xc0
            ? precision !== 8
            : ![8, 12].includes(precision)
      )
        return null;
      const ids = new Set<number>();
      for (let i = 0; i < components; i++) {
        const component = offset + 8 + 3 * i;
        const id = bytes[component]!;
        const sampling = bytes[component + 1]!;
        const table = bytes[component + 2]!;
        if (
          ids.has(id) ||
          sampling >>> 4 < 1 ||
          sampling >>> 4 > 4 ||
          (sampling & 15) < 1 ||
          (sampling & 15) > 4 ||
          table > (lossless ? 0 : 3)
        )
          return null;
        ids.add(id);
      }
      return {
        width: view.getUint16(offset + 5),
        height: view.getUint16(offset + 3),
      };
    }
    offset += length;
  }
  return null;
}

// Only accept spatial properties in meta/iprp/ipco, walking declared boundaries.
function avifDimensions(bytes: Uint8Array, view: DataView): Dimensions | null {
  const path = ['meta', 'iprp', 'ipco', 'ispe'];
  function walk(start: number, end: number, depth: number): Dimensions | null {
    for (let offset = start; offset < end;) {
      if (offset + 8 > end) return null;
      const size = view.getUint32(offset);
      if (size < 8 || offset + size > end) return null;
      const type = ascii(bytes, offset + 4, 4);
      if (type === path[depth]) {
        if (type === 'ispe') {
          if (size !== 20 || view.getUint32(offset + 8) !== 0) return null;
          return {
            width: view.getUint32(offset + 12),
            height: view.getUint32(offset + 16),
          };
        }
        const headerSize = type === 'meta' ? 12 : 8;
        if (
          size < headerSize ||
          (type === 'meta' && view.getUint32(offset + 8) !== 0)
        )
          return null;
        const found = walk(offset + headerSize, offset + size, depth + 1);
        if (found) return found;
      }
      offset += size;
    }
    return null;
  }
  return walk(0, bytes.length, 0);
}

function dimensions(
  mime: ImageMimeType,
  bytes: Uint8Array,
  view: DataView,
  fileSize: number,
): Dimensions | null {
  if (mime === 'image/png') {
    const depths: Record<number, number[]> = {
      0: [1, 2, 4, 8, 16],
      2: [8, 16],
      3: [1, 2, 4, 8],
      4: [8, 16],
      6: [8, 16],
    };
    if (
      !depths[bytes[25]!]?.includes(bytes[24]!) ||
      bytes[26] !== 0 ||
      bytes[27] !== 0 ||
      bytes[28]! > 1
    )
      return null;
    return { width: view.getUint32(16), height: view.getUint32(20) };
  }
  if (mime === 'image/jpeg') return jpegDimensions(bytes, view);
  if (mime === 'image/avif') return avifDimensions(bytes, view);
  const riffSize = view.getUint32(4, true);
  const chunkSize = view.getUint32(16, true);
  // The encoded payload may exceed our header window, but must fit the file.
  if (riffSize + 8 !== fileSize || 20 + chunkSize + (chunkSize % 2) > fileSize)
    return null;
  const chunk = ascii(bytes, 12, 4);
  if (chunk === 'VP8X' && bytes.length >= 30) {
    if (
      chunkSize !== 10 ||
      (bytes[20]! & 0xc1) !== 0 ||
      bytes.subarray(21, 24).some((byte) => byte !== 0)
    )
      return null;
    const uint24 = (offset: number) =>
      bytes[offset]! + (bytes[offset + 1]! << 8) + (bytes[offset + 2]! << 16);
    return { width: uint24(24) + 1, height: uint24(27) + 1 };
  }
  if (chunk === 'VP8L' && bytes.length >= 25 && bytes[20] === 0x2f) {
    const bits = view.getUint32(21, true);
    if (chunkSize < 5 || bits >>> 29 !== 0) return null;
    return { width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 };
  }
  if (
    chunk === 'VP8 ' &&
    chunkSize >= 10 &&
    (bytes[20]! & 1) === 0 &&
    bytes.length >= 30 &&
    bytes[23] === 0x9d &&
    bytes[24] === 0x01 &&
    bytes[25] === 0x2a
  ) {
    return {
      width: view.getUint16(26, true) & 0x3fff,
      height: view.getUint16(28, true) & 0x3fff,
    };
  }
  return null;
}

export async function inspectImage(file: File) {
  if (file.size > MAX_UPLOAD_BYTES) throw new AppError('PAYLOAD_TOO_LARGE');
  const mime = imageMimeTypeSchema.safeParse(file.type);
  if (!mime.success) throw new AppError('UNSUPPORTED_MEDIA_TYPE');
  // Read only the bounded header. R2 receives the Blob, without another full copy.
  const bytes = new Uint8Array(await file.slice(0, 64 * 1024).arrayBuffer());
  const view = new DataView(bytes.buffer);
  if (sniff(bytes, view) !== mime.data)
    throw new AppError('UNSUPPORTED_MEDIA_TYPE');
  const detected = dimensions(mime.data, bytes, view, file.size);
  if (!detected || detected.width <= 0 || detected.height <= 0)
    throw new AppError('UNSUPPORTED_MEDIA_TYPE');
  return {
    mime: mime.data,
    dimensions: detected,
  };
}

export const imageExtension: Record<ImageMimeType, string> = {
  'image/webp': 'webp',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/avif': 'avif',
};
