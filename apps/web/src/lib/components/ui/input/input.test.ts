import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import FormFixture from '../test-fixtures/form-fixture.svelte';

describe('Field', () => {
  it('associates label, description and error with its invalid input', () => {
    render(FormFixture);
    const input = screen.getByRole('textbox', { name: 'Nombre' });
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.classList.contains('aria-invalid:border-error')).toBe(true);
    const ids = input.getAttribute('aria-describedby')?.split(' ') ?? [];
    const descriptions = ids
      .map((id) => document.getElementById(id)?.textContent)
      .join(' ');
    expect(descriptions).toContain('Como aparece en tu identificación.');
    expect(descriptions).toContain('Escribe tu nombre');
  });
});
