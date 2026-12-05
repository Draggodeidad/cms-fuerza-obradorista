# Handoff T37 — Segunda revisión (Antigravity)

- Fecha: 2026-12-04 23:49 CST (America/Mexico_City)
- Feature: `004-frontend-mvp` · Tarea: **T37** · Rol: reviewer (segunda revisión)
- Rama: `feat/004-t37-hardening` · HEAD: `2b5f81b` · Base: `d2029ae`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T37`

## Veredicto: aprobado

Ronda 4 (`dc3f4e7..2b5f81b`) resuelve los tres hallazgos bloqueantes de [T37-review.md](../checkpoints/T37-review.md). Las pruebas base pasan sin alteraciones y las tres mutaciones provocaron el fallo esperado. Se conservan los límites documentados (D5/D6 para T56 y validación integrada de `pnpm audit` de T53).

## Archivos cambiados y restauración

- Creado únicamente: `specs/004-frontend-mvp/handoff/agy-T37.md`.
- Archivos alterados temporalmente para mutaciones y restaurados con `git checkout --`:
  - `apps/web/src/lib/components/public/seo/metadata.ts`
  - `apps/web/src/lib/components/public/lightbox/lightbox.svelte`
  - `apps/web/src/lib/components/public/layout/footer.svelte`
- Confirmación de restauración (`23:49 CST`): `git diff --exit-code` con código de salida `0`; `git status --short` muestra solo `?? specs/004-frontend-mvp/checkpoints/T37-review.md` y este handoff.

## Comandos de verificación

| Comando | Resultado | Hora (CST) |
|---|---|---|
| `FO_TASK=T37 pnpm --filter @fo/web test:e2e t37-seo t37-inp t37-keyboard critical/ --workers=3` (código sin alterar) | 46 aprobadas (32.0s) | 23:48 |
| Mutación (a) `metadata.ts:64` + `FO_TASK=T37 pnpm --filter @fo/web test:e2e t37-seo --workers=3` | 2 fallidas (`chromium-desktop` y `chromium-mobile` en `/notas/actividad-demo-1-actualizada`), 10 aprobadas (7.3s) | 23:48 |
| Mutación (b) `lightbox.svelte:111` + `FO_TASK=T37 pnpm --filter @fo/web test:e2e t37-keyboard --grep "salto, foco visible y visor con Escape" --workers=3` | 2 fallidas (`chromium-desktop` y `chromium-mobile`, `t37-keyboard.e2e.ts:14`) (12s) | 23:49 |
| Mutación (c) `footer.svelte:32` + `FO_TASK=T37 pnpm --filter @fo/web test:e2e critical/social --workers=3` | 2 fallidas (`chromium-desktop` y `chromium-mobile`, `critical/social.e2e.ts:47`) (14s) | 23:49 |
| `git diff --exit-code && git status --short` | `rc=0`; solo `T37-review.md` y `agy-T37.md` sin seguimiento | 23:49 |

## Revisión detallada

1. **Resolución de ronda 4 (`git diff dc3f4e7..2b5f81b`)** — *verificado en código y ejecución*:
   - **Hallazgo 1 (INP)** en `apps/web/e2e/t37-inp.e2e.ts:4-48`: valida que Chromium expone `performance.interactionCount` y `PerformanceObserver` para `'event'`, toma `initialCount` antes de la acción, espera con `expect.poll(() => page.evaluate(() => performance.interactionCount)).toBeGreaterThan(initialCount)` más dos `requestAnimationFrame`, y elimina `waitForTimeout(300)`. Esto distingue eventos `< 16 ms` omitidos por `durationThreshold: 16` de una interacción no observada.
   - **Hallazgo 2 (SEO)** en `apps/web/e2e/t37-seo.e2e.ts:13-77`: compara `<title>`, `og:title`, `meta[name="description"]`, `og:description`, `twitter:card`, `canonical`, `og:url`, `og:image` (con `request.get(image)` HTTP 200) y JSON-LD (`@type`, `url`, `headline`/`name`, `description`, `image`, `sameAs`) contra los valores renderizados/esperados. Confirmado con mutación (a).
   - **Hallazgo 3 (`docs/frontend/evidencia.md`)**: todas las filas de `docs/frontend/evidencia.md:45-67` coinciden ahora en comando, resultado y hora CST con `specs/004-frontend-mvp/checkpoints/T37.md:40-130`.
2. **Mutaciones** — *reproducido*:
   - **(a)** `apps/web/src/lib/components/public/seo/metadata.ts:64`: cambiar `headline: post.title` por `'Mutación T37'` hace fallar `t37-seo.e2e.ts:64` (`Expected: "Encuentro vecinal en Mérida 1"`, `Received: "Mutación T37"`).
   - **(b)** `apps/web/src/lib/components/public/lightbox/lightbox.svelte:111`: eliminar `aria-label={t.open(index + 1, photos.length)}` hace fallar `t37-keyboard.e2e.ts:14` (`getByRole('button', { name: /Abrir foto 1 de/ })` no encontrado).
   - **(c)** `apps/web/src/lib/components/public/layout/footer.svelte:32`: sustituir `href={social.url}` por `href="https://mutacion.invalid"` hace fallar `critical/social.e2e.ts:47` (el enlace con la URL editada no aparece en `contentinfo`).
3. **Fragilidad en `e2e/critical/**` y `e2e/t37-*`** — *deducido por inspección de código*:
   - No hay `waitForTimeout`, `.first()`, `.last()`, `.nth()` ni puertos fijos en `apps/web/e2e/critical/*.ts` ni `apps/web/e2e/t37-*.e2e.ts`.
   - Las pruebas que crean registros (`critical/{album,editor-permissions,post,social}.e2e.ts`, `t37-keyboard.e2e.ts`, `t37-dialogs.e2e.ts`) generan identificadores únicos con `crypto.randomUUID()` y limpian por API en `finally`.
4. **Acreditación en `docs/frontend/evidencia.md`** — *verificado por comparación documental*:
   - No marca como «acreditado» nada que `checkpoints/T37.md` no respalde: CA-44 y CA-46 declaran límites explícitos, CA-53 distingue el `pnpm audit` aprobado en T53 (pendiente de validación integrada) del fallo previo en la rama T37, y «Límites conocidos» recoge D5/D6, ausencia de CUA y alcance en Chromium.

## Hallazgos

- **Sugerencia (no bloqueante)** — *deducido*, `apps/web/e2e/t37-seo.e2e.ts:63`, `apps/web/e2e/t37-http.e2e.ts:92,98` y `apps/web/e2e/t37-keyboard.e2e.ts:229,321`: dependen de títulos y archivos concretos de la semilla (`Encuentro vecinal en Mérida 1`, `Encuentro en Mérida 1`, `demo-foto-01.png`). Es válido frente a la semilla fija actual; si la semilla cambia, habrá que actualizar esas constantes o leerlas del propio listado/API.

## Dudas abiertas

Ninguna.
