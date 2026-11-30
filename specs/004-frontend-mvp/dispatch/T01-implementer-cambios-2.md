# Encargo T01 — implementer (cambios 2, tras la revisión)

- Feature: 004-frontend-mvp
- ID: T01
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `9236c9100738a78aa2024930c92113f4ddc81317`
- Rama: `feat/004-t01-tokens`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T01`
- Alcance y prohibiciones: los de `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T01-implementer.md`. Revisión: `specs/004-frontend-mvp/checkpoints/T01-review.md` (no la edites ni la incluyas en commits).
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T01.md`
- Coordinador: terminal `t67`

El coordinador reprodujo estos cuatro hallazgos. Corrige exactamente esto, sin rehacer lo demás (las dependencias ya están instaladas):

1. **`cn` descarta clases del sistema** (`apps/web/src/lib/utils.ts`): `cn('text-muted text-body-sm')` → `text-body-sm`; a la inversa pierde la tipografía. Configura el motor (`cn` 0.5.2 expone `createEngine`, `cn/config`, `cn build` y `cn/vite`; lee sus tipos y README en `node_modules`) para que las utilidades tipográficas (`text-display-*`, `text-headline-*`, `text-kicker`, `text-ui-*`, `text-body-*`, `text-label-*`, `text-data`) sean un grupo distinto del color, y para que reconozca los espacios propios (`xs…4xl`, `gutter`, `page-max`, `reading-max`, `sidebar`, `touch-target`, `admin-max`, `form-max`, `dialog-max`, `menu-min`, `calendar-max`, `control-padding`…) en `p-*`, `gap-*`, `w-*`, `max-w-*`, `h-*`, `size-*`, etc., además de `shadow-float`, duraciones y curvas. `$lib/utils` sigue exportando `cn` con la misma firma. Pruebas Vitest: ambos órdenes de color + tipografía se conservan; gana la última de dos tipografías, de dos colores, de dos anchos, de dos rellenos; `px-md` + `px-lg`; variantes `sm:`/`hover:`. Comprueba si `tailwind-variants` (`tv`) combina clases con su propio merge y que no reintroduzca el problema.
2. **Calendario/date-picker** (`date-picker.svelte`, `popover-content.svelte`): el popover queda en 248px y el calendario (7 × 44px + relleno) desborda. Debe caber entero en 375px (viewport − 2 × gutter) y en 1280px, sin scroll horizontal, con objetivos de 44px (si en 375 no caben 7 × 44 más rellenos, reduce los rellenos, no las celdas).
3. **CSS propio fuera de `@layer`** en `app.css`: `.motion-*`, `.dialog-frame`, `.press-feedback`, `[data-slot=…]`, `.cn-toast` y los `max-width` ganan a las utilidades. Pásalos a `@layer components` (foco y reduced-motion global pueden quedarse donde deban ganar) y comprueba en el build que `class="max-w-admin-max"` ensancha un diálogo y que el toast sigue ganando a los estilos de `svelte-sonner`. Une los bloques repetidos de `.motion-pop` y `prefers-reduced-motion`. Un diálogo también debe poder **estrecharse o ensancharse** con `class` aunque exista `.dialog-frame`.
4. **Diálogo alto:** `dialog`, `alert-dialog`: alto máximo `100dvh − 2 × gutter` con scroll interno y el botón de cerrar visible; compruébalo en 375×667 con contenido largo (ruta temporal en 5201, borrada antes del commit).

Comprueba también `config.alias` obsoleto en Kit 3.4.1: si hay alternativa soportada que mantenga `$lib` en Vite, Vitest y tsconfig sin aviso, úsala; si no, anótalo.

Verificación: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm --filter @fo/web test && pnpm build && scripts/frontend/check-tokens.sh --self-test && pnpm audit --prod --audit-level high && scripts/sdd/check.sh` y `pnpm test:deploy` → verde. Commits acotados, checkpoint y `## Skills` actualizados, árbol limpio (salvo `T01-review.md`). Avisa: `hc send t67 "T01 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T01.md"`.
