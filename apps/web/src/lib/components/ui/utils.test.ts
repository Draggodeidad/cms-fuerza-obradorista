import { describe, expect, it } from 'vitest';
import { tv } from 'tailwind-variants/lite';
import { cn } from '$lib/utils';

describe('cn con tokens del sistema', () => {
  it('conserva color y tipografía en ambos órdenes', () => {
    expect(cn('text-muted text-body-sm')).toBe('text-muted text-body-sm');
    expect(cn('text-body-sm text-muted')).toBe('text-body-sm text-muted');
    expect(cn(tv({ base: 'text-body-sm text-muted' })())).toBe(
      'text-body-sm text-muted',
    );
  });
  it('resuelve conflictos de tokens y variantes', () => {
    for (const [input, output] of [
      ['text-body-sm text-headline-xl', 'text-headline-xl'],
      ['text-muted text-primary', 'text-primary'],
      ['w-sidebar w-calendar-max', 'w-calendar-max'],
      ['p-sm p-lg', 'p-lg'],
      ['px-md px-lg', 'px-lg'],
      ['sm:w-sidebar sm:w-page-max', 'sm:w-page-max'],
      ['hover:text-muted hover:text-primary', 'hover:text-primary'],
      ['shadow-float shadow-none', 'shadow-none'],
      ['duration-enter duration-exit', 'duration-exit'],
      ['ease-enter ease-exit', 'ease-exit'],
    ])
      expect(cn(input)).toBe(output);
  });
});
