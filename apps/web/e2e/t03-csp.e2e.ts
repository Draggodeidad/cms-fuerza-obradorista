import { test, expect } from './fixtures/test';
import { captureCspViolations } from './fixtures/csp';

test('cabeceras por superficie y CSP sin violaciones @csp', async ({
  page,
}) => {
  const violations = await captureCspViolations(page);
  for (const [path, panel] of [
    ['/', false],
    ['/admin/login', true],
    ['/admin', true],
    ['/no-existe', false],
  ] as const) {
    const response = await page.goto(path);
    expect(response).not.toBeNull();
    const headers = response!.headers();
    const policy = headers['content-security-policy'] ?? '';
    const script =
      policy
        .split(';')
        .find((directive) => directive.trim().startsWith('script-src ')) ?? '';
    const sources = (name: string) => {
      const directive = policy
        .split(';')
        .map((part) => part.trim().split(/\s+/))
        .find(([key]) => key === name);
      expect(directive, `Falta ${name}`).toBeDefined();
      return directive!
        .slice(1)
        .filter((source) => !/^'(nonce-|sha256-|sha384-|sha512-)/.test(source))
        .sort();
    };
    expect(sources('script-src')).toEqual(
      [
        "'self'",
        'https://platform.twitter.com',
        ...(panel ? ['https://challenges.cloudflare.com'] : []),
      ].sort(),
    );
    expect(sources('frame-src')).toEqual(
      [
        'https://www.youtube-nocookie.com',
        'https://www.facebook.com',
        'https://m.facebook.com',
        'https://www.instagram.com',
        'https://www.tiktok.com',
        'https://platform.twitter.com',
        ...(panel ? ['https://challenges.cloudflare.com'] : []),
      ].sort(),
    );
    expect(script).not.toMatch(/unsafe-(inline|eval)/);
    expect(policy).toContain("frame-ancestors 'none'");
    expect(headers['strict-transport-security']).toContain('includeSubDomains');
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(headers['permissions-policy']).toContain('camera=()');
    expect(headers['x-robots-tag']).toBe('noindex');
    if (panel) expect(headers['cache-control']).toContain('no-store');
    else {
      expect(script).not.toContain('challenges.cloudflare.com');
      if (path === '/')
        expect(
          await page
            .locator('script:not([type="application/ld+json"])')
            .count(),
        ).toBe(0);
    }
    expect(violations).toEqual([]);
  }
});
