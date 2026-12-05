# Encargo T60 — reviewer

- Feature: 004-frontend-mvp · ID: T60 (`fix`: 500 al arrancar en frío el servidor de desarrollo) · Rol: reviewer (la implementó Antigravity; tú eres otro agente)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `e3f1a97` · HEAD a revisar: `98d1d2b` · Rama: `feat/004-t60-dev-cold-start`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T60`
- Documentos: tarjeta T60 en `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/tasks.md`, `specs/004-frontend-mvp/handoff/agy-T60.md`, `checkpoints/T60.md`, `checkpoints/T54.md`. Sin UI: no leas `DESIGN.md` ni skills de diseño.
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T60-review.md` (heredoc entre comillas). Sin commits.

**Ritmo de cuota:** sin suite E2E completa. Filtra salidas.

1. **Causa:** reproduce tú la falla antes del cambio (revierte temporalmente `vite.config.ts` con `git stash` o `git show e3f1a97:apps/web/vite.config.ts > …`, restaura después y deja `git diff --exit-code` limpio) con `node scripts/frontend/check-cold-start.mjs T60 --attempts=2` y confirma que pasa después con `--attempts=3`.
2. **Efecto de `tsconfig: false`** en `optimizeDeps.rolldownOptions` (cliente y SSR): ¿afecta solo al escaneo y pre-empaquetado de dependencias o cambia algo del código de la app (alias, `paths`, decoradores, JSX)? ¿Algún efecto en `pnpm build` y en el bundle de producción? Compara `pnpm --filter @fo/web build` y `node scripts/frontend/bundle-budget.mjs` con la base.
3. **El script** `scripts/frontend/check-cold-start.mjs`: limpia procesos (grupo de procesos, sin huérfanos en el puerto), no imprime secretos, borra solo la caché de Vite de `apps/web`, códigos de salida correctos.
4. `FO_TASK=T60 pnpm --filter @fo/web test:e2e t54- t05- t09- --workers=3`, `pnpm lint`, `pnpm typecheck`.

Clasifica: **bloqueante** o **sugerencia**, con archivo:línea, reproducción y corrección; separa lo reproducido de lo deducido. Veredicto explícito. Al terminar: `hc send t6g "T60 reviewer hecho: specs/004-frontend-mvp/checkpoints/T60-review.md"`. Sin subagentes, sin push, sin cambiar permisos.
