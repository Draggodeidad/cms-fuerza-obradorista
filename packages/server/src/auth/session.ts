import { createMiddleware } from 'hono/factory';
import type { AppEnv } from '../env';
import { createAuth, toAuthUser } from './better-auth';

export function sessionMiddleware() {
  return createMiddleware<AppEnv>(async (c, next) => {
    // Cookie caching stays disabled: role, ban and temporary-password changes
    // must be read from D1 on every request.
    const isAuth = c.req.path.startsWith('/api/auth/');
    const { response: session, headers } = await createAuth(
      c.var.deps,
    ).api.getSession({
      headers: c.req.raw.headers,
      returnHeaders: true,
      query: { disableRefresh: isAuth },
    });
    c.set(
      'user',
      session && !session.user.banned ? toAuthUser(session.user) : null,
    );
    await next();
    if (!isAuth) {
      for (const cookie of headers.getSetCookie())
        c.header('Set-Cookie', cookie, { append: true });
    }
  });
}
