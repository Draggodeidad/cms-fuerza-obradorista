# Encargo T00 — implementer

- Feature: 001-api-mvp
- ID: T00
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `bc82fc3633c59c31ee5ac2521aba82d35faf2766`
- Rama: `feat/001-t00-foundation`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T00`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T00 — Foundation**), `docs/constitution.md`, `docs/adr/README.md`, `PROYECTO.md` (§8, §16, §18.1, §20 F0)
- Alcance de edición (únicos archivos permitidos; copiado de la tarjeta T00):
  - `package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `.npmrc`, `.nvmrc`, `.dev.vars.example`
  - `.prettierrc*`, `.prettierignore`, `eslint.config.js`, `tsconfig.json`
  - `.gitignore` (solo agregar líneas)
  - `scripts/check-architecture.mjs`
  - `README.md` (sección *Desarrollo*)
  - `packages/config/**`
  - `packages/{shared,db,server}/{package.json,tsconfig.json,vitest.config.ts,src/index.ts}`
  - `packages/server/{wrangler.test.jsonc,src/app.ts,test/health.test.ts}`
  - `apps/web/**`
  - `specs/001-api-mvp/checkpoints/T00.md`
- Criterios de aceptación: **CA-1** de la spec, más los de la tarjeta (ver abajo).
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → verde
  - `pnpm dev` (puerto **5310**, anótalo en tu checkpoint) + `curl -s localhost:5310/api/health` → `{"status":"ok"}`; después detén el servidor
  - `scripts/sdd/check.sh` → OK
- Checkpoint: `specs/001-api-mvp/checkpoints/T00.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t1y`

## Tarea

Implementa la tarjeta **T00 — Foundation** de `specs/001-api-mvp/tasks.md`, con el diseño de
`plan.md` (§Paquetes, §Servidor, §Pruebas, §Propiedad de archivos y decisión P-1).

Entregable (resumen de la tarjeta; manda la tarjeta si difiere):
- Monorepo pnpm (`engines` y `packageManager` fijados) con **todas** las dependencias de plan P-1
  instaladas (`hono`, `@hono/zod-validator`, `zod`, `drizzle-orm`, `drizzle-kit`, `better-auth`,
  `@better-auth/cli`, `uuidv7`, `vitest`, `@cloudflare/vitest-pool-workers`, `wrangler`,
  `@cloudflare/workers-types`, `@sveltejs/kit`, `svelte`, `vite`, `@sveltejs/adapter-cloudflare`,
  `@sveltejs/vite-plugin-svelte`, `svelte-check`, `typescript`, `eslint`, `typescript-eslint`,
  `eslint-plugin-svelte`, `prettier`, `prettier-plugin-svelte`, `tsx`), cada una en el paquete que
  la usa según el plan. Las tareas siguientes **no** podrán tocar `package.json` ni el lockfile:
  deja todo lo que necesitarán (por ejemplo, los paquetes de `packages/server` deben poder usar
  `@fo/shared` y `@fo/db` como dependencias de workspace).
- TS estricto (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`), ESLint flat con
  `@typescript-eslint/no-explicit-any: error`, Prettier.
- `scripts/check-architecture.mjs` con las reglas de capas del plan (§Pruebas, *Arquitectura*),
  ejecutado dentro de `pnpm lint`. Comprueba que falla con un import `routes → repository` puesto
  a propósito y revierte esa prueba (anota el resultado en el checkpoint; no la dejes en el repo).
- `@fo/shared` con `exports` por subrutas (`".": …`, `"./*": "./src/*.ts"`).
- `apps/web`: SvelteKit (Svelte 5, runes) con `adapter-cloudflare` y `hooks.server.ts` que delega
  `/api/*` y `/media/*` a `createApp()` de `@fo/server` con `platform.env` y `platform.ctx`.
- `apps/web/wrangler.jsonc`: `DB` (D1, `migrations_dir` → `../../packages/db/migrations`), `MEDIA`
  (R2), vars de `PROYECTO.md` §18.1, `compatibility_date` fijo, `nodejs_compat`,
  `observability.enabled`. IDs locales de marcador (no hay cuenta de Cloudflare).
- `@cloudflare/vitest-pool-workers` configurado en `packages/server` (`vitest.config.ts` +
  `wrangler.test.jsonc`) con D1 y R2.
- `packages/server/src/app.ts` mínimo con `GET /api/health` → 200 `{"status":"ok"}` (T04 lo amplía)
  y `packages/server/test/health.test.ts` como prueba de integración del Worker.
- Scripts raíz: `dev`, `build`, `lint`, `format`, `typecheck`, `test`, `db:generate`,
  `db:migrate:local`, `db:seed`, `db:seed-admin`, `api:smoke`. Los que apuntan a archivos de tareas
  futuras quedan declarados (`db:generate` → drizzle-kit con `packages/db/drizzle.config.ts`;
  `db:seed-admin` → `packages/server/scripts/seed-admin.ts`; `api:smoke` → `scripts/api-smoke.mjs`).
  `pnpm --filter @fo/<pkg> test -- <nombre>` debe filtrar por carpeta/archivo (lo usan las tareas siguientes).
  `pnpm test` no debe fallar en paquetes que aún no tienen pruebas (`passWithNoTests` o equivalente).
- `.dev.vars.example` sin secretos reales: solo las claves de prueba públicas de Turnstile y un
  marcador para `BETTER_AUTH_SECRET`. `.dev.vars` sigue ignorado en `.gitignore`.
- `README.md`: sección *Desarrollo* (requisitos, instalar, scripts, `pnpm dev`).

Criterios observables:
- CA-1: desde un clon limpio, `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` en verde; `GET /api/health` 200 `{"status":"ok"}` en la prueba de integración y en `pnpm dev` a través de `hooks.server.ts`.
- `pnpm lint` falla con un import `routes → repository` puesto a propósito (probado y revertido).
- `.dev.vars` ignorado; `.dev.vars.example` sin secretos reales.

## Instrucciones adicionales del coordinador
- T00 crea el lockfile: usa `pnpm install` (no `--frozen-lockfile`) para generarlo y, al final,
  verifica con `pnpm install --frozen-lockfile` que reproduce.
- Node local: v26.2.0; pnpm 11.4.0. Si alguna herramienta (workerd, vitest-pool-workers,
  drizzle-kit) no funciona con Node 26, fija versiones que funcionen y anótalo; si no hay
  combinación posible, marca bloqueo con evidencia y avisa.
- No edites archivos fuera del alcance (en particular `docs/**`, `specs/**` salvo tu checkpoint,
  `database.sql`, `PROYECTO.md`). Si necesitas algo fuera del alcance, marca bloqueo y avisa.
- Escribe el checkpoint **al iniciar** y después de cada avance verificable: rama, último commit,
  archivos sin commit, pruebas con resultado y hora (`scripts/sdd/now.sh`), bloqueo y siguiente
  acción concreta. Anota tu terminal (`echo $HC_TERMINAL_ID`) y el ID de sesión de Codex si lo ves.
- Commits locales acotados (Conventional Commits en español, p. ej. `chore(repo): …`,
  `feat(server): …`), identidad Git del usuario, **sin push y sin `Co-authored-by`**.
- No levantes servidores dev salvo para la verificación de health, en el puerto 5310, y detenlo después.
- Sin secretos en checkpoints ni commits; `.dev.vars` nunca se sube.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin editar fuera del alcance.
- Al terminar o bloquearte: `hc send t1y "T00 implementer <estado>: specs/001-api-mvp/checkpoints/T00.md"`.
