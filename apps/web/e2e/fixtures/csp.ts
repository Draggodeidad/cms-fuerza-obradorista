import type { Page } from '@playwright/test';

export async function captureCspViolations(page: Page): Promise<string[]> {
  const violations: string[] = [];
  await page.exposeFunction('__foCspViolation', (directive: string) => {
    violations.push(directive);
  });
  await page.addInitScript(() =>
    document.addEventListener('securitypolicyviolation', (event) => {
      const target = window as typeof window & {
        __foCspViolation: (directive: string) => void;
      };
      target.__foCspViolation(event.violatedDirective);
    }),
  );
  return violations;
}
