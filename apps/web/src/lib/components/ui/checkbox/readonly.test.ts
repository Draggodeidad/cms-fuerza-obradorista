import { render, screen, fireEvent } from '@testing-library/svelte';
import { expect, it } from 'vitest';
import Fixture from './readonly-fixture.svelte';
it('no cambia una casilla de solo lectura', async () => {
  render(Fixture);
  const control = screen.getByRole('checkbox', { name: 'Casilla de lectura' });
  await fireEvent.click(control);
  expect(control.getAttribute('data-state')).toBe('checked');
});
