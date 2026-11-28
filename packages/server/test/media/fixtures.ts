import type { ImageMimeType } from '@fo/shared/media';

const ascii = (text: string) => new TextEncoder().encode(text);
export function png(width = 640, height = 480) {
  const bytes = new Uint8Array(33);
  bytes.set([137, 80, 78, 71, 13, 10, 26, 10]);
  const view = new DataView(bytes.buffer);
  view.setUint32(8, 13);
  bytes.set(ascii('IHDR'), 12);
  view.setUint32(16, width);
  view.setUint32(20, height);
  bytes.set([8, 2, 0, 0, 0], 24);
  // CRC-32 of the IHDR type and payload.
  let crc = 0xffffffff;
  for (const byte of bytes.subarray(12, 29)) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++)
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  view.setUint32(29, (crc ^ 0xffffffff) >>> 0);
  return bytes;
}
export function jpeg(width = 640, height = 480) {
  const bytes = new Uint8Array(23);
  bytes.set([0xff, 0xd8, 0xff, 0xe0, 0, 4, 0, 0, 0xff, 0xc0, 0, 11, 8]);
  const view = new DataView(bytes.buffer);
  view.setUint16(13, height);
  view.setUint16(15, width);
  bytes.set([1, 1, 0x11, 0, 0xff, 0xd9], 17);
  return bytes;
}
export function webp(
  kind: 'VP8X' | 'VP8L' | 'VP8 ' = 'VP8X',
  width = 640,
  height = 480,
) {
  const chunkSize = kind === 'VP8L' ? 5 : 10;
  const bytes = new Uint8Array(20 + chunkSize + (chunkSize % 2));
  const view = new DataView(bytes.buffer);
  bytes.set(ascii('RIFF'));
  view.setUint32(4, bytes.length - 8, true);
  bytes.set(ascii('WEBP'), 8);
  bytes.set(ascii(kind), 12);
  view.setUint32(16, chunkSize, true);
  if (kind === 'VP8X') {
    const uint24 = (offset: number, value: number) => {
      bytes[offset] = value & 255;
      bytes[offset + 1] = (value >>> 8) & 255;
      bytes[offset + 2] = (value >>> 16) & 255;
    };
    uint24(24, width - 1);
    uint24(27, height - 1);
  } else if (kind === 'VP8L') {
    bytes[20] = 0x2f;
    view.setUint32(21, (width - 1) | ((height - 1) << 14), true);
  } else {
    bytes.set([0x9d, 0x01, 0x2a], 23);
    view.setUint16(26, width, true);
    view.setUint16(28, height, true);
  }
  return bytes;
}
const box = (type: string, payload: Uint8Array) => {
  const bytes = new Uint8Array(8 + payload.length);
  new DataView(bytes.buffer).setUint32(0, bytes.length);
  bytes.set(ascii(type), 4);
  bytes.set(payload, 8);
  return bytes;
};
export function avif(compatible = false, width = 640, height = 480) {
  const brands = new Uint8Array(12);
  brands.set(ascii(compatible ? 'mif1' : 'avif'));
  brands.set(ascii('avif'), 8);
  const ftyp = box('ftyp', brands);
  const spatial = new Uint8Array(12);
  const view = new DataView(spatial.buffer);
  view.setUint32(4, width);
  view.setUint32(8, height);
  const properties = box('iprp', box('ipco', box('ispe', spatial)));
  const metaBody = new Uint8Array(4 + properties.length);
  metaBody.set(properties, 4);
  const meta = box('meta', metaBody);
  const bytes = new Uint8Array(ftyp.length + meta.length);
  bytes.set(ftyp);
  bytes.set(meta, ftyp.length);
  return bytes;
}
export const formats: {
  mime: ImageMimeType;
  bytes: () => Uint8Array;
  ext: string;
}[] = [
  { mime: 'image/png', bytes: png, ext: 'png' },
  { mime: 'image/jpeg', bytes: jpeg, ext: 'jpg' },
  { mime: 'image/webp', bytes: webp, ext: 'webp' },
  { mime: 'image/avif', bytes: avif, ext: 'avif' },
];
export function file(
  bytes: Uint8Array = png(),
  type = 'image/png',
  name = '../../hostile.svg',
) {
  return new File([new Uint8Array(bytes)], name, { type });
}
export function uploadForm(
  image = file(),
  thumbnail = file(webp(), 'image/webp'),
) {
  const body = new FormData();
  body.set('image', image);
  body.set('thumbnail', thumbnail);
  return body;
}
