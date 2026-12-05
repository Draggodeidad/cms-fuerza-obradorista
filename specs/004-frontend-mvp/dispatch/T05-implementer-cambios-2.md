# Encargo T05 — implementer (cambios 2: E2E en la raíz)

- Feature: 004-frontend-mvp
- ID: T05
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `965d4ae`
- Rama: `feat/004-t05-admin-shell`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T05`
- Alcance: solo `apps/web/e2e/t05-shell.e2e.ts` y `specs/004-frontend-mvp/checkpoints/T05.md`.
- Coordinador: terminal `t6g`

T05 ya está integrada en la raíz. Allí, con un servidor `dev` recién arrancado y la máquina cargada, `t05-shell.e2e.ts` falla por tiempo y no por defecto. Fallos vistos en dos corridas:
- `editor 375 @axe @csp`: `getByRole('main')` (línea 16) o el encabezado «Sin permiso» tras `goto('/admin/usuarios')` no aparecen en 5 s.
- En la primera corrida también `admin 375` (un objetivo medido con 0 px: se midió antes de pintar) y «la acción móvil se oculta…» (`#t05` de `/dev/ui` tarda 3–6 s en cargar, como ya vimos en T13).

Es el mismo caso que T04 y T13: la primera compilación de cada ruta en Vite. Haz que cada espera tras una navegación (a `/admin`, `/admin/cuenta`, `/admin/usuarios`, `/dev/ui` y las demás rutas de este archivo) use `{ timeout: 30_000 }`. Mide los objetivos solo después de que el contenido esté visible. No cambies lo que comprueban las pruebas ni bajes ninguna expectativa.

Verificación, con `FO_TASK=T05`: `pnpm --filter @fo/web lint && FO_TASK=T05 pnpm --filter @fo/web test:e2e t05-` dos veces seguidas, la primera justo tras arrancar el servidor. Un solo commit en español, sin `Co-authored-by`. Árbol limpio salvo `T05-review.md`; puerto 5205 cerrado. Aviso: `hc send t6g "T05 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T05.md"`.
