# Encargo T07 — implementer

- Feature: 001-api-mvp
- ID: T07
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `f626b8b2b1ae8887dc91336ce269396d2726a6e7`
- Rama: `feat/001-t07-ci`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T07`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T07 — CI básica**), `docs/constitution.md`, `docs/adr/README.md` y los ADR citados en la tarjeta
- Alcance de edición (únicos archivos permitidos; copiado de la tarjeta T07):
  - `.github/workflows/ci.yml`
  - `specs/001-api-mvp/checkpoints/T07.md`
- Criterios de aceptación: **CA-9** de la spec.
- Pruebas esperadas:
  - Los mismos pasos del workflow en local: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm audit --prod --audit-level high` → verde (si `pnpm audit` reporta altas/críticas, **no** cambies dependencias: anótalas y repórtalas como bloqueo)
  - YAML válido: `python3 -c 'import yaml,sys; yaml.safe_load(open(".github/workflows/ci.yml"))'` o, si no hay PyYAML, `pnpm dlx` de un validador; anota cuál usaste
- Checkpoint: `specs/001-api-mvp/checkpoints/T07.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t1y`

## Tarea

Implementa la tarjeta **T07** de `specs/001-api-mvp/tasks.md`.

Entregable: `.github/workflows/ci.yml` que corre en `pull_request` y en `push` a `main`: checkout, pnpm (versión de `packageManager` en `package.json`) y Node de `.nvmrc` (`actions/setup-node` con `node-version-file` y caché de pnpm), `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` y `pnpm audit --prod --audit-level high`. `permissions: contents: read`, **sin secretos** y sin pasos de despliegue. Fija las acciones a versiones mayores estables (anota cuáles). Añade `concurrency` para cancelar ejecuciones viejas del mismo PR.

Criterios observables (CA-9): el workflow ejecuta install con lockfile congelado, lint, typecheck, test y build en Node y pnpm fijados, sin despliegue ni secretos. Verificación: los mismos comandos en local en verde y el YAML válido.

## Instrucciones adicionales del coordinador
- T00 ya creó el lockfile: corre `pnpm install --frozen-lockfile` al empezar (store de pnpm compartido).
- **No edites** `package.json` (raíz ni de paquetes), `pnpm-lock.yaml`, `pnpm-workspace.yaml` ni configs fuera de tu alcance (`tsconfig*`, `eslint.config.*`, `wrangler*.jsonc`, `apps/web/**`, `scripts/check-architecture.mjs`…). Si los necesitas, marca bloqueo en tu checkpoint y avisa; el coordinador decide.
- No edites `docs/adr/**`, `PROYECTO.md`, `specs/**` (salvo tu checkpoint) ni archivos de otras tareas.
- Escribe el checkpoint **al iniciar** y después de cada avance verificable: rama, último commit, archivos sin commit, pruebas con resultado y hora (`scripts/sdd/now.sh`), bloqueo y siguiente acción concreta. Anota tu terminal (`echo $HC_TERMINAL_ID`) y el ID de sesión de Codex si lo ves.
- Commits locales acotados a tu alcance (Conventional Commits en español), identidad Git del usuario, **sin push y sin `Co-authored-by`**.
- No levantes servidores dev.
- Sin secretos en checkpoints, encargos ni commits; `.dev.vars` nunca se sube.
- Antes de avisar que terminaste, corre también `pnpm lint && pnpm typecheck` en tu worktree.
- Si `scripts/sdd/check.sh` aplica, usa la versión del worktree (ya corregida).

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin editar fuera del alcance.
- Al terminar o bloquearte: `hc send t1y "T07 implementer <estado>: specs/001-api-mvp/checkpoints/T07.md"`.
