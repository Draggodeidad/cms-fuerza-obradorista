import { describe, expect, it } from 'vitest';
import type { AuthUser } from '@fo/shared/auth';
import { nextStep, safeRedirectTo } from './next-step';

const editor: AuthUser = {
  id: '1',
  name: 'Editor',
  email: 'editor@example.invalid',
  role: 'editor',
  twoFactorEnabled: false,
  mustChangePassword: false,
};
describe('session', () => {
  it('prioritizes password, then 2FA', () => {
    expect(nextStep(null)).toBe('/admin/login');
    expect(nextStep(editor)).toBe('ok');
    expect(
      nextStep({ ...editor, role: 'admin', mustChangePassword: true }),
    ).toBe('/admin/cuenta/contrasena');
    expect(nextStep({ ...editor, role: 'admin' })).toBe('/admin/cuenta');
    expect(nextStep({ ...editor, role: 'admin', twoFactorEnabled: true })).toBe(
      'ok',
    );
  });
  it('rejects external, encoded and login redirects', () => {
    for (const value of [
      '//evil.test',
      '/admin//evil',
      '/admin\\evil',
      '/admin/%2e%2e/evil',
      '/admin/%2flogin',
      '/admin/login?x=1',
      'https://evil.test',
      '/administrator',
    ])
      expect(safeRedirectTo(value)).toBe('/admin');
    expect(safeRedirectTo('/admin/notas?page=2')).toBe('/admin/notas?page=2');
  });
});
