# Encargo T41 — implementer (`fix` serial)

- Feature: 004-frontend-mvp
- ID: T41 (error anterior tras un 429 en Mi cuenta)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `1ed781e`
- Rama: `feat/004-t41-account-429`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T41`
- Alcance de edición (únicos archivos permitidos):
  - `apps/web/src/routes/admin/(session)/(panel)/cuenta/**`
  - `apps/web/src/lib/components/admin/two-factor/**`
  - `apps/web/e2e/t17-account.e2e.ts`
  - `specs/004-frontend-mvp/checkpoints/T41.md`
- Coordinador: terminal `t6g`

## Defecto (verificado en la revisión de T17)
Tras un `INVALID_PASSWORD` o `INVALID_CODE`, un intento posterior que recibe 429 muestra la cuenta atrás (`role="status"`), pero conserva el error anterior y el campo sigue con `aria-invalid="true"`. Puntos: `two-factor/enrollment.svelte` (manejo de fallos, ~línea 62) y `cuenta/+page.svelte` (desactivar, ~línea 112).

## Cambio pedido
- Limpia el error del campo al iniciar cada intento (alta, verificación del código y desactivación), de modo que un 429 deje solo la cuenta atrás.
- E2E con `page.route`, en los dos casos (alta y desactivar): un error de contraseña seguido de un 429 → no queda el error anterior, el campo no tiene `aria-invalid="true"` y la cuenta atrás se ve. Localizadores acotados al formulario o diálogo; sin `.first()`.
- Sin cambios visuales.

## Pruebas
- `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T41`
- `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && FO_TASK=T41 pnpm --filter @fo/web test:e2e t17- --workers=2`
- Si una corrida real de 2FA se corta: `scripts/frontend/dev-env.sh T41 --reset`. No imprimas secretos, códigos ni contraseñas.

## Reglas
- Un commit acotado (`fix(cuenta): limpiar el error anterior ante un límite`), sin push y sin `Co-authored-by`. Checkpoint con la plantilla `specs/_templates/checkpoint-worker.md`. Árbol limpio al terminar.
- «Bloqueado» solo si necesitas un archivo fuera de alcance, red o un permiso.
- Al terminar o bloquearte: `hc send t6g "T41 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T41.md"`.
