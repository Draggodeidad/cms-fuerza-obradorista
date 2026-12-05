import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';
import { parseDate } from '@internationalized/date';
import { afterEach, describe, expect, it } from 'vitest';
import DatePicker from './date-picker.svelte';

afterEach(cleanup);

describe('DatePicker', () => {
  it('exposes the label, selected date and error description', () => {
    render(DatePicker, {
      id: 'fecha',
      label: 'Fecha',
      value: parseDate('2026-11-26'),
      invalid: true,
      'aria-describedby': 'error-fecha',
    });
    const button = screen.getByRole('button', {
      name: /Fecha: 26 de noviembre de 2026/i,
    });
    expect(button.id).toBe('fecha');
    expect(button.getAttribute('aria-invalid')).toBe('true');
    expect(button.getAttribute('aria-describedby')).toBe('error-fecha');
    expect(button.classList.contains('border-error')).toBe(true);
  });

  it.each(['disabled', 'readonly'] as const)(
    '%s does not open the calendar',
    async (state) => {
      render(DatePicker, { label: 'Fecha', [state]: true });
      const button = screen.getByRole('button', { name: /^Fecha:/ });
      expect(button.hasAttribute('disabled')).toBe(state === 'disabled');
      if (state === 'readonly')
        expect(button.getAttribute('aria-disabled')).toBe('true');
      await fireEvent.click(button);
      expect(screen.queryByRole('dialog')).toBeNull();
    },
  );
});
