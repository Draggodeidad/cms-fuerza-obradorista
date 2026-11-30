import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import Input from './input.svelte';

describe('Input', () => {
  it('renders a labelled field and forwards its value', () => {
    render(Input, { props: { 'aria-label': 'Nombre', value: 'Ana' } });
    expect(
      (screen.getByRole('textbox', { name: 'Nombre' }) as HTMLInputElement)
        .value,
    ).toBe('Ana');
  });
});
