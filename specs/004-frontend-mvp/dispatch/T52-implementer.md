# Encargo T52 — implementer

- Feature: 004-frontend-mvp
- ID: T52 (`fix`: `preload-helper` sin excepción por nombre)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `d2029ae`
- Rama: `feat/004-t52-budget-preload-helper`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T52`
- Documentos (solo lectura): tarjeta (abajo), `spec.md` (CA-49), `specs/004-frontend-mvp/checkpoints/T33-review.md` (hallazgo 1), `apps/web/scripts/budget-utils.mjs`.
- Alcance de edición: `scripts/frontend/bundle-budget.mjs` y `specs/004-frontend-mvp/checkpoints/T52.md`. Nada más.
- Pruebas: `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T52`, `node scripts/frontend/bundle-budget.mjs`, `pnpm lint`, `scripts/sdd/check.sh`.
- **Ritmo de cuota:** sin E2E; salidas filtradas; sin avisos intermedios. No leas `DESIGN.md` ni skills de diseño.
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T52.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

### T52 — `fix` serial: `preload-helper` sin excepción por nombre (CA-49)
- **Objetivo:** que `bundle-budget.mjs` no acepte sin inspeccionar un chunk solo porque se llame `preload-helper`.
- **Origen:** revisión de T33 (2026-12-04, hallazgo 1, `checkpoints/T33-review.md`): excepción preexistente de `87e2c38` (T02); el runtime `rolldown-runtime` ya se fija por hash.
- **Rama:** `feat/004-t52-budget-preload-helper` · **Tamaño:** S · **Puerto:** 5252
- **Depende de:** T02, T33
- **Criterios:** CA-49
- **Alcance:** `scripts/frontend/bundle-budget.mjs`, `specs/004-frontend-mvp/checkpoints/T52.md`.
- **Entregable:** el chunk sin mapa se acepta solo si es el `rolldown-runtime` fijado o un `preload-helper` cuyo contenido coincide con un hash fijado (o se inspecciona); cualquier otro chunk sin mapa falla cerrado.
- **Skills:** no aplica.
- **Verificación:** `node scripts/frontend/bundle-budget.mjs` en verde; comprobación temporal (restaurada) de que un `preload-helper` con contenido distinto hace fallar el verificador; `pnpm lint`.

## Instrucciones
- Mira por qué `preload-helper` no tiene mapa en el build actual (¿existe ese chunk hoy en las rutas medidas?). Aplica el mismo patrón que `rolldown-runtime`: nombre **y** SHA-256 fijado, con un comentario que explique de dónde sale el hash. Si el chunk ya no aparece en ninguna ruta, elimina la excepción.
- Comprueba de forma temporal (y restaura con `git diff --exit-code`) que un `preload-helper` con un byte distinto hace fallar el verificador; anótalo en el checkpoint.
- Commit `fix(frontend): …` acotado, sin `Co-authored-by`; árbol limpio; `hc send t6g "T52 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T52.md"`.
