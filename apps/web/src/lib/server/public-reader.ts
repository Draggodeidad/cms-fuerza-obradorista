import { createDb } from '@fo/db';
import { createDeps } from '@fo/server/http/dependencies';
import {
  createNoopReadCache,
  createPublicReader,
} from '@fo/server/public/index';
import type { RequestEvent } from '@sveltejs/kit';
import { env } from 'cloudflare:workers';

/** Compose all request-bound dependencies afresh for each server load. */
export function getReader(event: RequestEvent) {
  const requestId = event.request.headers.get('x-request-id');
  return createPublicReader({
    ...createDeps({
      db: createDb(env.DB),
      media: env.MEDIA,
      env,
      now: () => new Date(),
      ctx: undefined,
      ...(requestId ? { requestId } : {}),
    }),
    readCache: createNoopReadCache(),
  });
}
