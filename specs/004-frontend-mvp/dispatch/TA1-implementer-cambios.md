# Encargo TA1 — implementer

- Feature: 004-frontend-mvp
- ID: TA1 (Carril api: `listCategories()` en la lectura pública)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `9236c9100738a78aa2024930c92113f4ddc81317`
- Rama: `feat/004-ta1-list-categories`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-TA1`
- Documentos (solo lectura): `specs/004-frontend-mvp/spec.md`, `specs/004-frontend-mvp/plan.md`, `specs/004-frontend-mvp/tasks.md` (tarjeta TA1, copiada abajo), `docs/constitution.md`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/skills.md`
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - `packages/server/src/modules/posts/public-service.ts`
  - `packages/server/src/modules/posts/public-repository.ts`
  - `packages/server/src/public/index.ts`
  - `packages/shared/src/schemas/public.ts`
  - `packages/server/test/public/**`
  - `docs/api/public.md`
  - `packages/server/test/hardening/audit-coverage.test.ts` (ampliado 2026-11-30: inventario de servicios que exige la suite de la raíz)
  - `specs/004-frontend-mvp/checkpoints/TA1.md`
- Pruebas esperadas:
  - `pnpm --filter @fo/server test -- public && pnpm --filter @fo/shared test && pnpm lint && pnpm typecheck` → verde.
- Checkpoint: `specs/004-frontend-mvp/checkpoints/TA1.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t67`

## Tarjeta (copia literal de tasks.md)

#### TA1 — Carril api: `listCategories()` en la lectura pública
- **Objetivo:** que los chips de `/notas` muestren los nombres vigentes (S-31, aprobado por el usuario).
- **Rama:** `feat/004-ta1-list-categories` · **Tanda:** 0 · **Tamaño:** S · **Puerto:** no usa
- **Depende de:** —
- **Criterios:** CA-42
- **Alcance:** `packages/server/src/modules/posts/public-service.ts`, `packages/server/src/modules/posts/public-repository.ts`, `packages/server/src/public/index.ts`, `packages/shared/src/schemas/public.ts`, `packages/server/test/public/**`, `docs/api/public.md`, `packages/server/test/hardening/audit-coverage.test.ts` (ampliado 2026-11-30: inventario de servicios que exige la suite de la raíz).
- **Entregable:**
  - `listCategories()` en `createPublicReader` → `PublicCategory[]` (`{ slug, name }`, esquema estricto ya existente) por `sortOrder`, solo lectura, sin HTTP.
  - Prueba con categoría renombrada y orden; documentación en `docs/api/public.md`.
- **Skills:** no aplica (sin UI) · revisión con las reglas de la 001.
- **Evidencia:** no aplica.
- **Verificación:** `pnpm --filter @fo/server test -- public && pnpm --filter @fo/shared test && pnpm lint && pnpm typecheck` → verde.
- **Riesgos:** Reglas de la 001: capas, Zod, ADR-0025, sin importar repositorios ajenos. Sin migraciones ni endpoints.

## Criterios de aceptación (texto de spec.md; aplican también las «Reglas comunes a todos los CA de pantalla»)

- **CA-42 (TA1)** — `createPublicReader().listCategories()` devuelve `{ slug, name }[]` por `sortOrder`, con esquema estricto y prueba. · Verificación: `pnpm --filter @fo/server test -- public && pnpm --filter @fo/shared test && pnpm lint && pnpm typecheck`.

## Instrucciones

- Primero: `pnpm install --frozen-lockfile`.
- Sin servidor: esta tarea no usa puerto.
- No edites `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `DESIGN.md`, `AGENTS.md` ni configuraciones fuera de tu alcance. Si los necesitas, marca bloqueo y avisa.
- Checkpoint al iniciar y después de cada avance verificable: rama, último commit, archivos sin commit, pruebas con resultado y hora, skills, bloqueo y siguiente acción concreta.
- Valida contra la versión **instalada** las API de terceros (`node_modules`); si difiere de la documentación, manda la librería y anótalo.
- Sin `any`, runes de Svelte 5, código en inglés, UI en español de México. Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`.
- Haz commit también del checkpoint y de la evidencia. Al terminar el árbol debe quedar limpio (`git status --short`).

## Notas del coordinador para esta tarea

- **Este es un encargo de cambios.** Tu rama ya tiene la implementación revisada y aprobada. La suite de la raíz falla en `packages/server/test/hardening/audit-coverage.test.ts` («classifies every service export…»): falta `posts/public-service.ts:listCategories` en el inventario de lecturas.
- Alcance de este encargo: **solo** ese archivo y tu checkpoint `checkpoints/TA1.md`. Registra la función como lectura pública, igual que `listPublishedPosts`; no debilites la prueba.
- Verificación: `pnpm --filter @fo/server test` **completo** en verde, `pnpm lint` y `pnpm typecheck`. Un commit acotado. Las dependencias ya están instaladas.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol.
- Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox.
- Al terminar o bloquearte: `hc send t67 "TA1 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/TA1.md"`.
