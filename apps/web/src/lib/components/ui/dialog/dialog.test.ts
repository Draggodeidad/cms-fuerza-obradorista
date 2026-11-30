import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import DialogFixture from './dialog-test-fixture.svelte';

describe('Dialog', () => {
  it('renders the open dialog with its accessible title', async () => {
    render(DialogFixture);
    expect(
      await screen.findByRole('dialog', { name: 'Confirmar' }),
    ).toBeTruthy();
  });
});
