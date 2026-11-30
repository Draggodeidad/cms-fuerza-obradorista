# Encargo T03 — implementer

- Feature: 002-despliegue-cloudflare
- ID: T03
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `f197aaccae43920640b7d172157e0363405b4553`
- Rama: `feat/002-t03-seed-admin`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T03`
- Documentos (solo lectura): `specs/002-despliegue-cloudflare/spec.md` (CA-3, CA-5, CA-14), `specs/002-despliegue-cloudflare/plan.md` (§Diseño 4 «Primer admin con destino explícito y sin secreto remoto», §Archivos, tabla de pruebas CA-3, Riesgos «Bindings remotos/seed»), `specs/002-despliegue-cloudflare/tasks.md` (fila **T03**), `docs/constitution.md`, `MEMORY.md`, `PROYECTO.md` §14
- Alcance de edición (únicos archivos permitidos):
  - `packages/server/scripts/seed-admin.ts`
  - `packages/server/scripts/seed-admin-input.ts` (nuevo)
  - `packages/server/scripts/seed-admin-remote.ts` (nuevo)
  - `packages/server/scripts/seed-admin.test.ts` (nuevo)
  - `specs/002-despliegue-cloudflare/checkpoints/T03.md`
- Criterios de aceptación: CA-3 (parte automatizable; la corrida contra staging la hace el usuario después), CA-5 y CA-14.
- Pruebas esperadas:
  - `node --import tsx --test packages/server/scripts/seed-admin.test.ts` (desde la raíz) → verde
  - `pnpm --filter @fo/server test` → verde
  - `pnpm lint && pnpm typecheck && pnpm test && pnpm build` → verde
  - Local sin destino, con datos ficticios en una persistencia temporal o en la local ya migrada: `pnpm db:migrate:local && ADMIN_EMAIL=<ficticio> ADMIN_PASSWORD=<ficticia> pnpm db:seed-admin` → mismo comportamiento que hoy. Anota cómo lo probaste.
- Checkpoint: `specs/002-despliegue-cloudflare/checkpoints/T03.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t4r`

## Tarea

Implementa la fila **T03** según `plan.md` §Diseño 4. Resumen de lo que debe cumplirse (el plan manda en el detalle):

1. **Destino:** `DB_SEED_TARGET=local|staging|production`; ausente → local. Rechaza vacío explícito, valores desconocidos y **cualquier** argumento (`--email`, `--password`, `--env`, etc.) sin hacer eco del valor. No infieras el destino de `CLOUDFLARE_ENV` ni del último build. Credenciales solo por `ADMIN_EMAIL`/`ADMIN_PASSWORD` o prompt oculto. Muestra «Destino: <entorno>» antes de pedirlas.
2. **Local:** la rama de hoy queda igual (`getPlatformProxy` con `remoteBindings:false`, persistencia actual, `createAuth().api.createUser`, mensajes actuales).
3. **Remoto:** config fuente leída con `unstable_readConfig` de Wrangler (sin regex sobre JSONC, sin config de salida del build). Debe haber exactamente un binding `DB` con ID real: si es relleno (`00000000-…`), error fijo **antes** de abrir el proxy. Config JSON mínima temporal fuera del repo (`mkdtemp` 0700, archivo 0600) con solo ese `d1_databases` con `remote:true`; `getPlatformProxy({ configPath, persist:false, envFiles:[], remoteBindings:true })`. `dispose()` y borrado en `finally` y ante señales.
4. **Escritura remota:** `hashPassword` de la export pública `better-auth/crypto` (sin `BETTER_AUTH_SECRET`, sin `createAuth` remoto). SELECT previo por email normalizado → si existe, mensaje fijo y salida 1, sin modificar nada. Si no, **un** `db.batch` de Drizzle con dos INSERT parametrizados (`user` y `account` con `providerId: "credential"`), con las columnas actuales de `packages/db/src/schema/auth.ts`: rol admin, `must_change_password=1`, `two_factor_enabled=0`, `email_verified=0`. Ningún UPDATE/UPSERT/REPLACE.
5. **Aislamiento:** lo remoto corre en un proceso hijo Node (`seed-admin-remote.ts`, con el loader tsx ya instalado). Credenciales por IPC (no argv ni entorno); respuesta IPC cerrada (`created|existing|failed`), nunca Error/SQL/parámetros. stdout/stderr del hijo se capturan y descartan. Entorno mínimo del hijo, sin `ADMIN_*` ni secretos de Better Auth, con `WRANGLER_WRITE_LOGS=false` y telemetría apagada. Mensajes del padre exactos del plan.
6. **Pruebas** (`seed-admin.test.ts`, sin credenciales reales y sin red): parseo de los tres destinos y default; rechazo de args sin eco; sin destino no se toca lo remoto; selección de config y `remote:true`/`remoteBindings:true` mediante una factory falsa; las comillas viajan como parámetros; `verifyPassword` oficial acepta el hash generado; datos finales correctos; el duplicado deja intactos rol y contraseña; el fallo del segundo INSERT revierte ambos sobre una D1 **local** temporal (aplica las migraciones de `packages/db/migrations` en ese temporal); `dispose` y limpieza ante error; canarios que no aparecen en errores, stdout ni stderr.

Si `better-auth/crypto` no resuelve desde `packages/server/scripts`, o `unstable_readConfig`/`getPlatformProxy` no admiten lo que pide el plan en el Wrangler instalado, **no** copies algoritmos ni uses rutas internas: es un bloqueo y avisas con la evidencia.

## Contexto común de T01 (ya integrada)
- `pnpm test` = `pnpm -r --if-present test` y después `pnpm test:deploy`. `test:deploy` hace **un** build local (`CLOUDFLARE_ENV= pnpm build`) y luego corre **en un solo proceso** `node --import tsx --test` con todos los `scripts/*.test.mjs` y `packages/server/scripts/*.test.ts`, desde la raíz del repo. Tus pruebas deben: no volver a hacer build, no depender del orden ni del estado que dejen otras, usar puertos efímeros y directorios temporales, y limpiar al terminar.
- Otras dos tareas corren en paralelo en otros worktrees (T02 noindex, T03 seed-admin, T04 smoke de deploy). Sus archivos no se cruzan con los tuyos: no los crees ni los edites.

## Instrucciones adicionales del coordinador
- Corre `pnpm install --frozen-lockfile` al empezar (el store de pnpm es compartido). No agregues dependencias ni cambies versiones ni `package.json`: si te hiciera falta, es un **bloqueo** y avisas.
- **No** toques la cuenta de Cloudflare: nada de `wrangler login`, `--remote`, deploy real ni creación de recursos. Sin servidores `dev` (salvo que el encargo lo pida, con puerto propio anotado).
- No edites nada fuera del alcance (ni `tasks.md`, ni `checkpoint.md` del coordinador, ni ADR, ni `MEMORY.md`, ni lockfile).
- Escribe el checkpoint **al iniciar** y después de cada avance verificable: rama, último commit, archivos sin commit, pruebas con resultado y hora (`scripts/sdd/now.sh`), bloqueo y siguiente acción concreta. Anota tu terminal (`echo $HC_TERMINAL_ID`) y la cuota de Codex que veas.
- Commits locales acotados al alcance, en Conventional Commits en español, con la identidad Git del usuario. **Sin push y sin `Co-authored-by`.**
- Sin secretos ni credenciales reales en código, pruebas, commits o checkpoint; usa valores ficticios y canarios.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin editar fuera del alcance.
- Al terminar o bloquearte: `hc send t4r "T03 implementer <estado>: specs/002-despliegue-cloudflare/checkpoints/T03.md"`.
