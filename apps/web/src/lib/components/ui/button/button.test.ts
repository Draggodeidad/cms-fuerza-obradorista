import { render, screen, cleanup } from '@testing-library/svelte';
import { afterEach, describe, expect, it } from 'vitest';
import Button from './button.svelte';

afterEach(cleanup);
describe('Button', () => {
  it('renders the primary and destructive variants', () => {
    const primary = render(Button);
    expect(screen.getByRole('button').classList.contains('bg-primary')).toBe(
      true,
    );
    primary.unmount();
    render(Button, { props: { variant: 'destructive' } });
    expect(screen.getByRole('button').classList.contains('bg-error')).toBe(
      true,
    );
  });
  it('disables a button', () => {
    render(Button, { props: { disabled: true } });
    expect(screen.getByRole('button').hasAttribute('disabled')).toBe(true);
  });
  it('forwards the destination to a link', () => {
    render(Button, { props: { href: '/notas', 'aria-label': 'Notas' } });
    expect(
      screen.getByRole('link', { name: 'Notas' }).getAttribute('href'),
    ).toBe('/notas');
  });
});
