import { env } from 'cloudflare:workers';
import { createExecutionContext } from 'cloudflare:test';
import { createApp } from '../../src/app';

export function request(
  path: string,
  init: RequestInit = {},
  app = createApp(),
) {
  return app.request(path, init, env, createExecutionContext());
}
