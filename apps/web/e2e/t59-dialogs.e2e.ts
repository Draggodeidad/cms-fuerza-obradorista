import { test, expect } from './fixtures/test';
import { expectNoAxeViolations } from './fixtures/axe';

for (const [path, title] of [
  ['/admin/galeria', 'Nuevo álbum'],
  ['/admin/redes', 'Agregar red'],
  ['/admin/usuarios', 'Nueva cuenta'],
  ['/admin/medios', 'Subir imágenes'],
] as const) {
  test(`${title}: axe y movimiento reducido @axe @movimiento`, async ({
    newContext,
    isMobile,
  }) => {
    const context = await newContext({
      storageState: 'e2e/.auth/admin.json',
      reducedMotion: 'reduce',
      viewport: isMobile
        ? { width: 375, height: 812 }
        : { width: 1280, height: 800 },
    });
    const page = await context.newPage();
    await page.goto(path);
    const trigger = page.getByRole('button', { name: title, exact: true });
    await expect(trigger).toBeVisible({ timeout: 30_000 });
    await page.evaluate(() => {
      const captured: { property: string; duration: number }[] = [];
      Object.assign(window, { t59Captured: captured });
      const inspect = () => {
        for (const animation of document.getAnimations()) {
          const effect = animation.effect;
          if (!(effect instanceof KeyframeEffect)) continue;
          const duration = effect.getComputedTiming().duration;
          for (const frame of effect.getKeyframes()) {
            for (const property of Object.keys(frame)) {
              if (
                ['offset', 'computedOffset', 'easing', 'composite'].includes(
                  property,
                )
              )
                continue;
              captured.push({ property, duration: Number(duration) });
            }
          }
        }
      };
      document.addEventListener('transitionrun', inspect, true);
      document.addEventListener('animationstart', inspect, true);
      const sample = () => {
        inspect();
        requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    });
    await trigger.click();
    const dialog = page.getByRole('dialog', { name: title });
    await expect(dialog).toBeVisible();
    await expectNoAxeViolations(page);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    const captured = await page.evaluate(
      () =>
        (
          window as unknown as {
            t59Captured: { property: string; duration: number }[];
          }
        ).t59Captured,
    );
    expect(
      captured.filter(
        ({ property, duration }) => property !== 'opacity' || duration > 120,
      ),
    ).toEqual([]);
  });
}
