import { secureHeaders } from 'hono/secure-headers';
import { createMiddleware } from 'hono/factory';
import type { AppEnv } from '../env';

export function securityHeaders() {
  const secure = secureHeaders({
    referrerPolicy: 'strict-origin-when-cross-origin',
    xFrameOptions: 'DENY',
    permissionsPolicy: { camera: [], microphone: [], geolocation: [] },
  });
  return createMiddleware<AppEnv>(async (c, next) => {
    await secure(c, next);
    c.header('X-Robots-Tag', 'noindex');
  });
}
