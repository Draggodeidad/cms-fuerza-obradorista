# Encargo T53 — implementer

- Feature: 004-frontend-mvp
- ID: T53
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `3309d4b`
- Rama: `feat/004-t53-cross-spawn`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T53`
- Documentos (solo lectura): tarjeta (abajo), `spec.md` (criterios citados), `MEMORY.md`, `specs/004-frontend-mvp/checkpoints/T37.md` (sección de defectos).
- Alcance de edición: `pnpm-workspace.yaml` (solo `overrides`), `pnpm-lock.yaml`, `specs/004-frontend-mvp/checkpoints/T53.md`. Nada más; si necesitas otro archivo, bloqueo.
- **Ritmo de cuota:** sin suite E2E completa (la corre el coordinador); solo las pruebas de la tarjeta. Salidas filtradas. Sin avisos intermedios. No leas `DESIGN.md` ni skills de diseño.
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T53.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

### T53 — `fix` serial: `cross-spawn` vulnerable vía ESLint
- **Objetivo:** que `pnpm audit --prod --audit-level high` quede limpio.
- **Origen:** defecto D2 de T37 (2026-12-04): `cross-spawn@7.0.6` (1 crítica y 2 altas, GHSA-ghv9-86vm-4v8m, GHSA-m6qr-m48x-3xhh, GHSA-w3gc-668g-rf8f; afectan a Windows) llega por `eslint` desde `packages/config` (`dependencies`). Versiones corregidas: ≥ 7.1.1.
- **Rama:** `feat/004-t53-cross-spawn` · **Tamaño:** S · **Puerto:** 5253
- **Depende de:** T01, T37
- **Criterios:** CA-53
- **Alcance:** `pnpm-workspace.yaml` (solo `overrides`), `pnpm-lock.yaml`, `specs/004-frontend-mvp/checkpoints/T53.md`.
- **Entregable:** override con versión exacta `cross-spawn: 7.1.2` (las demás versiones del monorepo están fijadas), lockfile regenerado sin otros cambios de versiones.
- **Skills:** no aplica.
- **Verificación:** `pnpm install` y luego `pnpm install --frozen-lockfile`; `pnpm audit --prod --audit-level high` rc=0; `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`; diff del lockfile acotado a `cross-spawn`.

## Reglas
- `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T53` antes de probar (en T53, primero `pnpm install` para regenerar el lockfile).
- Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar. No cambies permisos ni sandbox. No imprimas `.dev.vars` ni cookies.
- Al terminar o bloquearte: `hc send t6g "T53 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T53.md"`.
