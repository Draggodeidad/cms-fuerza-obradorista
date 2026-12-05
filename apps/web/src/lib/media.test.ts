import { expect, it } from 'vitest';
import { mediaUrl } from '@fo/shared/media';
import { mediaSrcset } from './media';

it('construye URLs y candidatos de imagen seguros', () => {
  expect(mediaUrl('fotos/una foto.webp', 'https://example.test')).toBe(
    'https://example.test/fotos/una%20foto.webp',
  );
  expect(mediaSrcset('/mini.webp', '/foto.webp')).toBe(
    '/mini.webp 400w, /foto.webp 1920w',
  );
  expect(() => mediaSrcset('/a,b', '/foto.webp')).toThrow();
});
