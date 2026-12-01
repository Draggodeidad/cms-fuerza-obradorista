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
      if (path === '/') expect(await page.locator('script').count()).toBe(0);
    }
    expect(violations).toEqual([]);
  }
});
