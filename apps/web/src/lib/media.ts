export { mediaUrl } from '@fo/shared/media';

export function mediaSrcset(thumbnailUrl: string, fullUrl: string): string {
  if ([thumbnailUrl, fullUrl].some((url) => /[\s,]/.test(url)))
    throw new TypeError('URL de imagen inválida');
  return `${thumbnailUrl} 400w, ${fullUrl} 1920w`;
}
