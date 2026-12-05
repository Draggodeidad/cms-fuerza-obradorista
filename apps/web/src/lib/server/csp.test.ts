import { describe, expect, it } from 'vitest';
import { surfaceCsp } from './csp';

describe('csp', () => {
  it('preserves nonces and isolates panel capabilities', () => {
    const base =
      "script-src 'self' 'nonce-abc'; frame-src https://example.com; img-src 'self'; connect-src 'self'";
    const publicPolicy = surfaceCsp(base, false, 'https://media.example/path');
    const panelPolicy = surfaceCsp(base, true, 'https://media.example/path');
    expect(publicPolicy).toContain("'nonce-abc'");
    expect(publicPolicy).not.toContain('challenges.cloudflare.com');
    expect(publicPolicy).not.toContain('blob:');
    expect(panelPolicy).toContain('challenges.cloudflare.com');
    expect(panelPolicy).toContain('blob:');
    expect(panelPolicy).toContain('https://media.example');
    expect(panelPolicy).not.toContain('unsafe-inline');
  });
});
