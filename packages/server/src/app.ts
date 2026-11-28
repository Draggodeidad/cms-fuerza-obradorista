import { Hono } from 'hono';

export function createApp() {
  return new Hono().get('/api/health', (c) =>
    c.json({ status: 'ok' as const }),
  );
}

export type AppType = ReturnType<typeof createApp>;

// The test Worker instantiates Hono per request, like the SvelteKit hook.
export default {
  fetch(request: Request, env: object, ctx: ExecutionContext) {
    return createApp().fetch(request, env, ctx);
  },
} satisfies ExportedHandler<object>;
