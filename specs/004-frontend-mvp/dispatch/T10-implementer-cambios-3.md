# Encargo T10 — implementer (cambios 3: texto)

- Feature: 004-frontend-mvp
- ID: T10
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `b35692b`
- Rama: `feat/004-t10-uploader`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T10`
- Alcance: `packages/shared/src/ui-text/upload.ts`, `apps/web/e2e/t10-*.e2e.ts`, `apps/web/e2e/shots/t10.shots.ts`, `specs/004-frontend-mvp/evidence/T10/**`, `specs/004-frontend-mvp/checkpoints/T10.md`. No toques `T10-review.md` ni `evidence/T10/review/`.
- Coordinador: terminal `t6g`

El texto `unconfirmed` dice «Búscala en Medios», pero en el panel la sección se llama «Imágenes» (`shellText.media` en `packages/shared/src/ui-text/shell.ts`). El error venía del encargo anterior. Cámbialo a «Imágenes», ajusta lo que lo compruebe y regenera las capturas `no-confirmada-{375,1280}`. Míralas.

Verificación: `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && FO_TASK=T10 pnpm --filter @fo/web test:e2e t10- && scripts/frontend/screenshots.sh T10 && scripts/frontend/screenshots.sh T10 --check && pnpm typecheck`. Un solo commit en español, sin `Co-authored-by`. Árbol limpio salvo los archivos del reviewer; puerto 5210 cerrado. Aviso: `hc send t6g "T10 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T10.md"`.
