import type { IncomingMessage, ServerResponse } from 'node:http';
import adapter from '@sveltejs/adapter-cloudflare';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig, type Plugin } from 'vite';
import tailwindcss from '@tailwindcss/vite';

function devNoindex(): Plugin {
  const middleware = (
    _req: IncomingMessage,
    res: ServerResponse,
    next: () => void,
  ) => {
    const existing = res.getHeader('X-Robots-Tag');
    if (!existing) res.setHeader('X-Robots-Tag', 'noindex');
    else if (!/\bnoindex\b/i.test(String(existing))) {
      res.setHeader('X-Robots-Tag', `${existing}, noindex`);
    }
    next();
  };

  return {
    name: 'dev-noindex',
    configureServer: (server) => {
      server.middlewares.use(middleware);
    },
    configurePreviewServer: (server) => {
      server.middlewares.use(middleware);
    },
  };
}

export default defineConfig({
  resolve: { alias: { $lib: new URL('./src/lib', import.meta.url).pathname } },
  // CA-54: Rolldown no resuelve "$app/tsconfig" al escanear dependencias en frío;
  // sin tsconfig: false omite el pre-bundling y recarga SSR bajo concurrencia.
  optimizeDeps: {
    rolldownOptions: { tsconfig: false },
  },
  ssr: {
    optimizeDeps: {
      rolldownOptions: { tsconfig: false },
    },
  },
  plugins: [
    devNoindex(),
    tailwindcss(),
    sveltekit({
      adapter: adapter({ config: './wrangler.jsonc' }),
      compilerOptions: { runes: true },
      // CA-49: sin lista de rutas en el cliente, el JS público no crece por cada ruta.
      router: { resolution: 'server' },
      csp: {
        mode: 'auto',
        directives: {
          'default-src': ['self'],
          'script-src': ['self', 'https://platform.twitter.com'],
          'style-src': ['self'],
          'style-src-attr': ['unsafe-inline'],
          'img-src': ['self', 'https://i.ytimg.com'],
          'font-src': ['self'],
          'connect-src': ['self'],
          'frame-src': [
            'https://www.youtube-nocookie.com',
            'https://www.facebook.com',
            'https://m.facebook.com',
            'https://platform.twitter.com',
            'https://www.instagram.com',
            'https://www.tiktok.com',
          ],
          'object-src': ['none'],
          'base-uri': ['self'],
          'form-action': ['self'],
          'frame-ancestors': ['none'],
        },
      },
    }),
  ],
});
