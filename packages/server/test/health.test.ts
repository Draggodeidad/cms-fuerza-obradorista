import { env } from 'cloudflare:workers';
import { SELF } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app';

describe('GET /api/health', () => {
  it('responde sin sesión mediante el Worker', async () => {
    const response = await SELF.fetch('https://example.test/api/health');
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('application/json');
    expect(await response.json()).toEqual({ status: 'ok' });
  });

  it('permite peticiones directas a la factory con los bindings', async () => {
    const response = await createApp().request('/api/health', {}, env);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: 'ok' });
  });

  it('dispone de D1 y R2 locales en el runtime de Workers', async () => {
    expect(await env.DB.prepare('SELECT 1 AS value').first('value')).toBe(1);
    await env.MEDIA.put('health-check', 'ok');
    const object = await env.MEDIA.get('health-check');
    expect(await object?.text()).toBe('ok');
    await env.MEDIA.delete('health-check');
  });
});
