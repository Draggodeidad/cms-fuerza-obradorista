import { describe, expect, it } from 'vitest';
import { readSession } from './read-session';

describe('readSession', () => {
  it('reads current state on each request', async () => {
    let temporary = true;
    const fetcher: typeof fetch = async () =>
      Response.json({
        user: {
          id: '1',
          name: 'A',
          email: 'a@example.invalid',
          role: 'editor',
          mustChangePassword: temporary,
        },
      });
    expect((await readSession(fetcher))?.mustChangePassword).toBe(true);
    temporary = false;
    expect((await readSession(fetcher))?.mustChangePassword).toBe(false);
  });
  it('does not treat a server failure as an anonymous session', async () => {
    await expect(
      readSession(async () => new Response('', { status: 500 })),
    ).rejects.toThrow('HTTP 500');
  });
});
