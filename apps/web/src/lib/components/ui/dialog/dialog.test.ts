import { fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import DialogFixture from '../test-fixtures/dialog-fixture.svelte';

describe('Dialog', () => {
  it('opens, contains focus, closes on Escape and returns focus', async () => {
    render(DialogFixture);
    const trigger = screen.getByRole('button', { name: 'Mostrar diálogo' });
    trigger.focus();
    await fireEvent.click(trigger);
    const dialog = await screen.findByRole('dialog', { name: 'Confirmar' });
    expect(
      [...dialog.classList].some((name) => name.startsWith('duration-')),
    ).toBe(false);
    await waitFor(() =>
      expect(dialog.contains(document.activeElement)).toBe(true),
    );
    screen.getByRole('button', { name: 'Fuera', hidden: true }).focus();
    await waitFor(() =>
      expect(dialog.contains(document.activeElement)).toBe(true),
    );
    await fireEvent.keyDown(document.activeElement ?? document.body, {
      key: 'Escape',
    });
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });
});
