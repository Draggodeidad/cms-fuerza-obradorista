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
  plugins: [
    devNoindex(),
    tailwindcss(),
    sveltekit({
      alias: { $lib: 'src/lib' },
      adapter: adapter({ config: './wrangler.jsonc' }),
      compilerOptions: { runes: true },
    }),
  ],
});
