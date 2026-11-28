import { z } from 'zod';

export const allowedImageMimeTypes = [
  'image/webp',
  'image/jpeg',
  'image/png',
  'image/avif',
] as const;
export const imageMimeTypeSchema = z.enum(allowedImageMimeTypes);
export type ImageMimeType = z.infer<typeof imageMimeTypeSchema>;

/** baseUrl is the serving root; key is the complete, unencoded R2 key. */
export function mediaUrl(key: string, baseUrl: string): string {
  const path = key
    .replace(/^\/+/, '')
    .split('/')
    .map(encodeURIComponent)
    .join('/');
  return `${baseUrl.replace(/\/+$/, '')}/${path}`;
}
