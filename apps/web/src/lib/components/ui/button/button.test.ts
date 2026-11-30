import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import Button from './button.svelte';

describe('Button', () => {
  it('renders an enabled button with the primary token', () => {
    render(Button);
    const button = screen.getByRole('button');
    expect(button.hasAttribute('disabled')).toBe(false);
    expect(button.classList.contains('bg-primary')).toBe(true);
  });
});
