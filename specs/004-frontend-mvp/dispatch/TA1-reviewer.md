# Encargo TA1 — reviewer

- Feature: 004-frontend-mvp
- ID: TA1 (Carril api: `listCategories()` en la lectura pública)
- Rol: reviewer (Codex distinto del implementer)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `9236c9100738a78aa2024930c92113f4ddc81317`
- Rama: `feat/004-ta1-list-categories`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-TA1`
- Documentos (solo lectura): `specs/004-frontend-mvp/spec.md`, `specs/004-frontend-mvp/plan.md`, `specs/004-frontend-mvp/tasks.md` (tarjeta TA1, copiada abajo), `docs/constitution.md`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/skills.md`
- Encargo del implementer: `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/TA1-implementer.md` · su checkpoint: `specs/004-frontend-mvp/checkpoints/TA1.md`
- Alcance de edición (únicos archivos permitidos; sin commits):
  - `specs/004-frontend-mvp/checkpoints/TA1-review.md`
- Pruebas esperadas:
  - `pnpm --filter @fo/server test -- public && pnpm --filter @fo/shared test && pnpm lint && pnpm typecheck` → verde.
- Checkpoint: `specs/004-frontend-mvp/checkpoints/TA1-review.md` (plantilla + *Hallazgos* y *Veredicto*). Comprueba con `wc -c` que no quede vacío antes de avisar.
- Coordinador: terminal `t67`

## Tarea

Revisa el diff `9236c9100738a78aa2024930c92113f4ddc81317..HEAD`. No edites código ni hagas commits.

**Contrato.** Compara con la ficha del inventario y con la API real (`packages/server`, `packages/shared`): endpoints o servicios, campos, límites, errores por `code`, permisos y los 4 estados. Compara con spec, plan, `DESIGN.md`, `AGENTS.md` y la constitución: Zod compartido, sin HTML del cliente, sin `any`, capas, secretos fuera de logs, textos en `ui-text`, público sin código del panel. Comprueba que solo se tocaron archivos del alcance y que no hay `.dev.vars` ni `demo-accounts.json`. Comprueba que las pruebas **prueban** lo que dice cada CA (sin asserts vacíos ni `skip`).

**Clasificación.** *Bloqueante:* contradecir `DESIGN.md`; violación de accesibilidad (axe, teclado, foco, objetivo < 44px); estado faltante; error de contrato; problema visual evidente en 375px o 1280px (desborde, corte, solape, texto ilegible); incumplimiento de seguridad o de rendimiento con CA. *Sugerencia:* preferencias de gusto que no contradicen nada.

Cada hallazgo: severidad (`bloqueante` | `menor` | `sugerencia`), archivo:línea, qué falla, cómo reproducirlo y corrección sugerida. Sin hallazgos inventados. Veredicto: `aprobado` | `cambios`.

## Tarjeta (copia literal de tasks.md)

#### TA1 — Carril api: `listCategories()` en la lectura pública
- **Objetivo:** que los chips de `/notas` muestren los nombres vigentes (S-31, aprobado por el usuario).
- **Rama:** `feat/004-ta1-list-categories` · **Tanda:** 0 · **Tamaño:** S · **Puerto:** no usa
- **Depende de:** —
- **Criterios:** CA-42
- **Alcance:** `packages/server/src/modules/posts/public-service.ts`, `packages/server/src/modules/posts/public-repository.ts`, `packages/server/src/public/index.ts`, `packages/shared/src/schemas/public.ts`, `packages/server/test/public/**`, `docs/api/public.md`.
- **Entregable:**
  - `listCategories()` en `createPublicReader` → `PublicCategory[]` (`{ slug, name }`, esquema estricto ya existente) por `sortOrder`, solo lectura, sin HTTP.
  - Prueba con categoría renombrada y orden; documentación en `docs/api/public.md`.
- **Skills:** no aplica (sin UI) · revisión con las reglas de la 001.
- **Evidencia:** no aplica.
- **Verificación:** `pnpm --filter @fo/server test -- public && pnpm --filter @fo/shared test && pnpm lint && pnpm typecheck` → verde.
- **Riesgos:** Reglas de la 001: capas, Zod, ADR-0025, sin importar repositorios ajenos. Sin migraciones ni endpoints.

## Criterios de aceptación

- **CA-42 (TA1)** — `createPublicReader().listCategories()` devuelve `{ slug, name }[]` por `sortOrder`, con esquema estricto y prueba. · Verificación: `pnpm --filter @fo/server test -- public && pnpm --filter @fo/shared test && pnpm lint && pnpm typecheck`.

## Notas del coordinador

- Reglas de la 001: capas `routes → service → repository → db`, sin importar repositorios ajenos, ADR-0025, Zod estricto, solo lectura, sin HTTP, sin migraciones. ¿El dato sale por el esquema estricto como en el resto del lector público, o se acepta igual que los demás métodos? Compruébalo en el código.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin commits, sin editar fuera del alcance.
- Al terminar: `hc send t67 "TA1 reviewer <aprobado|cambios>: specs/004-frontend-mvp/checkpoints/TA1-review.md"`.
