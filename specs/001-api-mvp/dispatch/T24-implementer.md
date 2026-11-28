# Encargo T24 — implementer

- Feature: 001-api-mvp
- ID: T24
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `304e7a4`
- Rama: `feat/001-t24-prod-deps`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T24`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T24 — fix(deps): drizzle-kit fuera del grafo de producción**), `docs/constitution.md`, `docs/adr/README.md` y los ADR citados en la tarjeta, `plan.md` §Seguimiento 2026-11-28 (T24), `checkpoints/PLAN2.md` (experimentos en `/tmp/fo-plan2-pnpm`)
- Alcance de edición (únicos archivos permitidos; copiado de la tarjeta T24):
  - `.pnpmfile.cjs` (nuevo, raíz)
  - `pnpm-lock.yaml`
  - `README.md` (solo una nota en la sección *Desarrollo*)
  - `pnpm-workspace.yaml` (solo si se justifica; anótalo)
  - `specs/001-api-mvp/checkpoints/T24.md`
- Criterios de aceptación: **CA-22**, más los criterios de la tarjeta T24.
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → verde
  - `pnpm audit --prod` → 0 avisos (sin `auditConfig.ignore*` ni nivel más permisivo)
  - `pnpm why --prod drizzle-kit` → vacío; `pnpm why drizzle-kit` → sigue en dev de `@fo/db`
  - `pnpm db:generate && git diff --exit-code packages/db` → sin deriva
  - `pnpm audit` (completo) → anota el resultado antes y después (los avisos de dev pueden quedar)
- Checkpoint: `specs/001-api-mvp/checkpoints/T24.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t1y`

## Tarea

Implementa la tarjeta **T24** con el diseño de `plan.md` §Seguimiento 2026-11-28 (T24).

- Crea `.pnpmfile.cjs` con el *hook* `readPackage` acotado a `better-auth` **1.7.28**, que borra `drizzle-kit` de `peerDependencies` y `peerDependenciesMeta`. Sin cambiar versiones ni ningún `package.json`.
- Regenera el lockfile con pnpm 11.4.0 (`pnpm install`, sin `--frozen-lockfile`) y revisa el diff: solo debe desaparecer la arista `better-auth → drizzle-kit` del snapshot de runtime, y aparecer el checksum del pnpmfile si pnpm lo agrega. No edites el lockfile a mano. Después verifica que `pnpm install --frozen-lockfile` reproduce.
- Comprueba que ESLint/Prettier/`scripts/check-architecture.mjs` no fallan con el archivo CommonJS. Si hace falta excluirlo, **no** edites configs fuera de tu alcance: márcalo como bloqueo.
- Comprueba que CI (`.github/workflows/ci.yml`, solo lectura) no necesita cambios: el pnpmfile se lee por defecto.
- `README.md` (*Desarrollo*): por qué existe el *hook*, a qué versión aplica y cuándo retirarlo (al actualizar Better Auth o pnpm).
- Si el *hook* rompe auth o migraciones en la validación completa, no amplíes el alcance: registra la evidencia y el bloqueo (CA-22 permite documentar que no hay una corrección limpia).

## Instrucciones adicionales del coordinador
- T00 ya creó el lockfile: corre `pnpm install --frozen-lockfile` al empezar (store de pnpm compartido).
- Fuera de los archivos de tu alcance, **no edites** `package.json` (raíz ni de paquetes), `pnpm-lock.yaml`, `pnpm-workspace.yaml` ni configs fuera de tu alcance (`tsconfig*`, `eslint.config.*`, `wrangler*.jsonc`, `apps/web/**`, `scripts/check-architecture.mjs`…). Si los necesitas, marca bloqueo en tu checkpoint y avisa; el coordinador decide.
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
- Al terminar o bloquearte: `hc send t1y "T24 implementer <estado>: specs/001-api-mvp/checkpoints/T24.md"`.
