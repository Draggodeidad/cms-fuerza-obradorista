import { demoHtml } from './demo-fixture';

// El catálogo reemplaza solo la miniatura; el fixture conserva el HTML del servidor.
export const demoDisplayHtml = demoHtml.replace(
  'https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
  '/src/lib/content/demo-youtube.png',
);
