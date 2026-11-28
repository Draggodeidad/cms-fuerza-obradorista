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
    bytes.length >= 24 &&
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
    if (marker === undefined || marker === 0xda || marker === 0xd9) return null;
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
    if (offset + 2 > bytes.length) return null;
    const length = view.getUint16(offset);
    if (length < 2 || offset + length > bytes.length) return null;
    if (startOfFrame.includes(marker) && length >= 7) {
      return {
        width: view.getUint16(offset + 5),
        height: view.getUint16(offset + 3),
      };
    }
    offset += length;
  }
  return null;
}

// Walk ISOBMFF box boundaries, not arbitrary occurrences of the text "ispe".
function avifDimensions(
  bytes: Uint8Array,
  view: DataView,
  start = 0,
  end = bytes.length,
  depth = 0,
): Dimensions | null {
  if (depth > 4) return null;
  for (let offset = start; offset + 8 <= end;) {
    const size = view.getUint32(offset);
    if (size < 8 || offset + size > end) return null;
    const type = ascii(bytes, offset + 4, 4);
    if (type === 'ispe' && size >= 20) {
      return {
        width: view.getUint32(offset + 12),
        height: view.getUint32(offset + 16),
      };
    }
    if (['meta', 'iprp', 'ipco'].includes(type)) {
      const found = avifDimensions(
        bytes,
        view,
        offset + (type === 'meta' ? 12 : 8),
        offset + size,
        depth + 1,
      );
      if (found) return found;
    }
    offset += size;
  }
  return null;
}

function dimensions(
  mime: ImageMimeType,
  bytes: Uint8Array,
  view: DataView,
): Dimensions | null {
  if (mime === 'image/png')
    return { width: view.getUint32(16), height: view.getUint32(20) };
  if (mime === 'image/jpeg') return jpegDimensions(bytes, view);
  if (mime === 'image/avif') return avifDimensions(bytes, view);
  const chunk = ascii(bytes, 12, 4);
  if (chunk === 'VP8X' && bytes.length >= 30) {
    const uint24 = (offset: number) =>
      bytes[offset]! + (bytes[offset + 1]! << 8) + (bytes[offset + 2]! << 16);
    return { width: uint24(24) + 1, height: uint24(27) + 1 };
  }
  if (chunk === 'VP8L' && bytes.length >= 25 && bytes[20] === 0x2f) {
    const bits = view.getUint32(21, true);
    return { width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 };
  }
  if (
    chunk === 'VP8 ' &&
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
  const detected = dimensions(mime.data, bytes, view);
  return {
    mime: mime.data,
    dimensions:
      detected && detected.width > 0 && detected.height > 0 ? detected : null,
  };
}

export const imageExtension: Record<ImageMimeType, string> = {
  'image/webp': 'webp',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/avif': 'avif',
};
