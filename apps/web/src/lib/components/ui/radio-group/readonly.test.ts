import { render, screen, fireEvent } from '@testing-library/svelte';
import { expect, it } from 'vitest';
import Fixture from './readonly-fixture.svelte';
it('no cambia una opción de solo lectura', async () => {
  render(Fixture);
  await fireEvent.click(screen.getByRole('radio', { name: 'Dos' }));
  expect(
    screen.getByRole('radio', { name: 'Uno' }).getAttribute('data-state'),
  ).toBe('checked');
});
