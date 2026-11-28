# Encargo T17 — implementer

- Feature: 001-api-mvp
- ID: T17
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `6334b4adf854d208df45d110fac446dd5035ff72`
- Rama: `feat/001-t17-sveltekit-audit`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T17`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T17 — fix(deps): SvelteKit sin vulnerabilidades altas**), `docs/constitution.md`, `docs/adr/README.md` y los ADR citados en la tarjeta, `docs/adr/0002-una-app-sveltekit-en-un-worker-con-hono.md`, `specs/001-api-mvp/checkpoints/T00.md` y `T00-review.md` (decisiones de versiones de T00) y `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T07/specs/001-api-mvp/checkpoints/T07.md` (origen del aviso)
- Alcance de edición (únicos archivos permitidos; copiado de la tarjeta T17):
  - `apps/web/**` (incluido `apps/web/package.json`)
  - `pnpm-lock.yaml`
  - `pnpm-workspace.yaml`
  - `packages/server/package.json` (solo si hace falta para los peers de Better Auth)
  - `README.md` (sección *Desarrollo*, si cambian versiones o comandos)
  - `specs/001-api-mvp/checkpoints/T17.md`
- Criterios de aceptación: los de la tarjeta **T17**: `pnpm audit --prod --audit-level high` → exit 0, y CA-1 sigue en verde (incluido el health por `hooks.server.ts` en `pnpm dev`).
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm audit --prod --audit-level high` → verde
  - `pnpm dev` en el puerto **5317** (anótalo; no cambies el 5310 por defecto de `apps/web/package.json`: pásalo por CLI) + `curl -s localhost:5317/api/health` → `{"status":"ok"}`; después detén el servidor
  - `pnpm audit --prod` completo: lista en el checkpoint los avisos bajos/moderados que queden
- Checkpoint: `specs/001-api-mvp/checkpoints/T17.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t1y`

## Tarea

Implementa la tarjeta **T17** de `specs/001-api-mvp/tasks.md`.

Contexto: T07 detectó que `pnpm audit --prod --audit-level high` falla por GHSA-3r8g-jcqq-3p5j (alta) en `@sveltejs/kit` 2.70.4 (vulnerable `>=2.42.0 <=3.1.0`, corregida `>=3.1.1`). La rama 2.x termina en 2.70.4 sin parche; `latest` es 3.4.1. T00 se quedó en kit 2.70.4 + `@sveltejs/adapter-cloudflare` 7.2.10 porque, según su checkpoint, "SvelteKit 3/adaptador 9 dejaron de aportar platform.env/ctx". Existe también la línea `adapter-cloudflare-8` (8.0.4): evalúa si sirve.

Entregable:
- Sube `@sveltejs/kit` a ≥ 3.1.1 (preferible la última 3.x estable) con `@sveltejs/adapter-cloudflare`, `@sveltejs/vite-plugin-svelte`, `svelte` y `svelte-check` compatibles. Versiones exactas fijadas, como el resto del repo.
- `apps/web/src/hooks.server.ts` sigue delegando `/api/*` y `/media/*` a `createApp()` de `@fo/server` con los **bindings** y el **contexto de ejecución por petición** (ADR-0002, constitución II.4). Si kit 3 ya no expone `event.platform.env`/`event.platform.ctx`, usa el mecanismo oficial del adaptador o de `cloudflare:workers` (`env`, `waitUntil`/ctx) y **cita la fuente** (docs o changelog) en el checkpoint. Sin estado global de módulo que guarde datos de una petición.
- Mantén el resto de dependencias sin cambios salvo las que exija la subida (anota cada cambio de versión y por qué).
- Si la configuración de `apps/web` cambia (`vite.config.ts`, `svelte.config.*`, `wrangler.jsonc`, `app.d.ts`, tipos), mantén lo que T00 dejó: `DB`/`MEDIA`, vars de §18.1, `compatibility_date` fijo, `nodejs_compat`, `observability.enabled`, `migrations_dir`.
- `README.md` (sección *Desarrollo*) solo si cambian versiones o comandos.

Si ninguna combinación de kit ≥ 3.1.1 permite cumplir ADR-0002 (bindings y ctx por petición), **no** silencies la auditoría con overrides: marca bloqueo con la evidencia (versiones probadas, errores) y avisa; el coordinador lo llevará al usuario.

Nota: T01 y T02 trabajan en paralelo en `packages/db` y `packages/shared`; no los toques. Eres la única tarea que edita el lockfile.

## Instrucciones adicionales del coordinador
- T00 ya creó el lockfile: corre `pnpm install --frozen-lockfile` al empezar (store de pnpm compartido).
- **Excepción de T17:** a diferencia de otras tareas, T17 **sí** puede editar los archivos de su alcance (`apps/web/**`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `packages/server/package.json` solo para peers, `README.md` sección *Desarrollo*). No edites ningún otro `package.json`, `tsconfig*` fuera de `apps/web`, `eslint.config.*`, `packages/server/wrangler.test.jsonc` ni `scripts/check-architecture.mjs`; si los necesitas, marca bloqueo y avisa. Al terminar, `pnpm install --frozen-lockfile` debe reproducir tu lockfile.
- No edites `docs/adr/**`, `PROYECTO.md`, `specs/**` (salvo tu checkpoint) ni archivos de otras tareas.
- Escribe el checkpoint **al iniciar** y después de cada avance verificable: rama, último commit, archivos sin commit, pruebas con resultado y hora (`scripts/sdd/now.sh`), bloqueo y siguiente acción concreta. Anota tu terminal (`echo $HC_TERMINAL_ID`) y el ID de sesión de Codex si lo ves.
- Commits locales acotados a tu alcance (Conventional Commits en español), identidad Git del usuario, **sin push y sin `Co-authored-by`**.
- Solo levanta `pnpm dev` para la verificación de health, en el puerto 5317, y detenlo después.
- Sin secretos en checkpoints, encargos ni commits; `.dev.vars` nunca se sube.
- Antes de avisar que terminaste, corre también `pnpm lint && pnpm typecheck` en tu worktree.
- Si `scripts/sdd/check.sh` aplica, usa la versión del worktree (ya corregida).

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin editar fuera del alcance.
- Al terminar o bloquearte: `hc send t1y "T17 implementer <estado>: specs/001-api-mvp/checkpoints/T17.md"`.
