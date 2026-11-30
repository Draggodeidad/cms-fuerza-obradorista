import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import StatesFixture from './test-fixtures/states-fixture.svelte';

describe('estados de Bits UI', () => {
  it('expone el estado marcado y la pestaña activa', () => {
    render(StatesFixture);
    expect(
      screen
        .getByRole('checkbox', { name: 'Casilla' })
        .getAttribute('data-state'),
    ).toBe('checked');
    expect(
      screen
        .getByRole('switch', { name: 'Interruptor' })
        .getAttribute('data-state'),
    ).toBe('checked');
    expect(
      screen.getByRole('tab', { name: 'Uno' }).getAttribute('data-state'),
    ).toBe('active');
  });
});
