# Encargo T37 — segunda revisión (Antigravity)

- Feature: 004-frontend-mvp · Spec: `specs/004-frontend-mvp/spec.md` (CA-43…CA-57)
- Tarea: **T37** (Endurecimiento del frontend) · Rol: reviewer (segunda revisión; la primera la hizo Codex)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md` y `AGENTS.md` (léelos primero)
- Rama: `feat/004-t37-hardening` · HEAD: `2b5f81b` · Base: `d2029ae`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T37`
- Contexto: `specs/004-frontend-mvp/checkpoints/T37.md`, `checkpoints/T37-review.md` (primera revisión, sin commit en este worktree), `docs/frontend/evidencia.md`, encargos `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T37-*.md`.

## Archivos que puedes tocar
- **Solo** `specs/004-frontend-mvp/handoff/agy-T37.md` (créalo).
- Para el punto 2 puedes alterar **temporalmente** archivos de `apps/web/e2e/t37-*.e2e.ts`, `apps/web/e2e/critical/**` o de `apps/web/src/**`, y **debes restaurarlos** (`git checkout -- <archivo>` y `git diff --exit-code` limpio al final).
- Prohibido tocar cualquier otro archivo, hacer commits, push o cambiar la configuración del repo.

## Qué revisar
1. Que la ronda 4 (`git diff dc3f4e7..2b5f81b`) resuelve los hallazgos 1–3 de `T37-review.md`.
2. **Mutaciones** (lo que la primera revisión no pudo hacer): rompe a propósito 3 cosas de la app y comprueba que la prueba correspondiente **falla**: (a) cambia el `headline` del JSON-LD de la nota en `apps/web/src/lib/seo/**` → `t37-seo` debe fallar; (b) elimina el `aria-label` o el nombre accesible de un control que cubra `t37-keyboard` o `critical/` → debe fallar; (c) una tercera a tu criterio (p. ej. una aserción de `critical/` sobre datos guardados). Restaura después de cada una.
3. Pruebas frágiles en `e2e/critical/**` y `e2e/t37-*`: esperas fijas, localizadores por orden, datos sin limpiar, dependencias entre pruebas.
4. Que `evidencia.md` no marque «acreditado» nada que el checkpoint no pruebe.

## Criterio de aceptación de tu trabajo
- `FO_TASK=T37 pnpm --filter @fo/web test:e2e t37-seo t37-inp t37-keyboard critical/ --workers=3` en verde sobre el código sin alterar, y cada mutación con la prueba esperada en rojo.
- `git status --short` al final: solo `handoff/agy-T37.md` y `checkpoints/T37-review.md` (este último ya estaba).
- **No** corras la suite E2E completa ni Lighthouse. Filtra salidas largas.

## Handoff (obligatorio): `specs/004-frontend-mvp/handoff/agy-T37.md`
- Archivos cambiados (debería ser ninguno salvo el handoff) y confirmación de restauración.
- Comandos de verificación que corriste y su resultado (con hora de `scripts/sdd/now.sh`).
- Hallazgos: **bloqueante** o **sugerencia**, archivo:línea, reproducción y corrección; separa lo reproducido de lo deducido.
- Veredicto: **aprobado** o **cambios**.
- Dudas abiertas.

No imprimas `.dev.vars`, cookies ni contraseñas. Al terminar o si te bloqueas: `hc send t6g "T37 agy reviewer <hecho|bloqueado>: specs/004-frontend-mvp/handoff/agy-T37.md"`.
