# Encargo T16 — implementer

- Feature: 001-api-mvp
- ID: T16
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `c3e25db970dfa0bdfb1c6883149a0a9b08e2d5ae`
- Rama: `feat/001-t16-hardening`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T16`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T16 — Endurecimiento del MVP**), `docs/constitution.md`, `docs/adr/README.md` y los ADR citados en la tarjeta, spec §Contrato HTTP completo, `docs/api/*.md`, `packages/server/src/app.ts` (todas las rutas), `test/helpers/{auth,db,request}.ts`, `packages/shared/src/errors.ts`, `PROYECTO.md` §16 y §20
- Alcance de edición (únicos archivos permitidos; copiado de la tarjeta T16):
  - `packages/server/test/hardening/**`
  - `scripts/api-smoke.mjs`
  - `README.md` (solo la sección *API: levantar y verificar*)
  - `specs/001-api-mvp/checkpoints/T16.md`
- Criterios de aceptación: **CA-18** de la spec.
- Pruebas esperadas:
  - `pnpm --filter @fo/server test -- hardening` → verde
  - Clon limpio fuera del repo (p. ej. `git clone /home/dragodeidad/Documents/fuerza-obradorista -b feat/001-api-mvp /tmp/fo-t16-clone`, y en él tu rama de T16 con `git fetch` del worktree si la necesitas): `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm db:migrate:local && pnpm db:migrate:local && pnpm db:seed-admin` → verde (la segunda migración sin cambios)
  - En ese clon: `.dev.vars` local desde `.dev.vars.example` con un secreto aleatorio (nunca se sube), `cd apps/web && pnpm exec vite dev --host 127.0.0.1 --port 5316 --strictPort &` y `pnpm api:smoke` (con la URL base apuntando al 5316) → verde; detén el servidor al terminar
  - `pnpm audit --prod` → sin altas ni críticas (anota bajas/moderadas)
- Checkpoint: `specs/001-api-mvp/checkpoints/T16.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t1y`

## Tarea

Implementa la tarjeta **T16** de `specs/001-api-mvp/tasks.md`. **No corrijas código de módulos**: si encuentras defectos, repórtalos en tu checkpoint (sección *Defectos*, cada uno con ruta, reproducción, severidad y módulo dueño) y sigue; el coordinador creará tareas `fix` (T18+).

Entregable:
- `test/hardening/permissions-matrix.test.ts`: tabla de **todas** las rutas de la app (derivadas de `AppType`/de las rutas montadas por `createApp()`; falla si aparece una ruta no listada en la tabla) × {anon, editor, admin} con el estado esperado según la spec (`—`, `E+`, `A`), más admin sin 2FA → 403 `TWO_FACTOR_REQUIRED` en `/api/admin/*`. Usa los helpers de `test/helpers/auth.ts`.
- `test/hardening/logs.test.ts`: recorre flujos con contraseña, cookie y token conocidos (login, 2FA, cambio de contraseña, creación de usuario, subida) y verifica que no aparecen en ninguna línea de log.
- `test/hardening/audit-coverage.test.ts`: cada ruta que modifica algo deja su fila en `audit_log` (con acción y entidad esperadas).
- `test/hardening/contracts.test.ts`: todas las rutas aparecen en `docs/api/*.md` y cada código de error usado en el código está en el catálogo de `@fo/shared/errors`.
- `scripts/api-smoke.mjs`: flujo por HTTP real contra un servidor levantado (URL base por variable de entorno, por defecto `http://127.0.0.1:5316`), solo con `node:` (sin dependencias nuevas): login del admin sembrado (credenciales por entorno, nunca impresas) con el token de prueba de Turnstile → activar/verificar 2FA con TOTP calculado en el script (`node:crypto`, RFC 6238) → notas (crear, editar, publicar) → medios (subir una imagen mínima generada en el script) → álbum (crear, agregar foto, publicar) → redes → ajustes → bitácora (ver las filas). Sale con código ≠ 0 al primer fallo, con un mensaje claro y sin secretos.
- `README.md` sección *API: levantar y verificar*: procedimiento desde un clon limpio (instalar, `.dev.vars`, migrar, sembrar admin, levantar, `api:smoke`).

Criterios (CA-18) y reporte en `checkpoints/T16.md`: comandos y resultados con hora; migración desde cero **dos veces** (la segunda sin cambios); `pnpm audit --prod`; matriz de permisos en verde para **todas** las rutas; ningún log con contraseñas, tokens ni cookies; cada acción que modifica deja su fila; todas las rutas en `docs/api/`; y la lista de defectos (o "ninguno").

Notas del coordinador para tu reporte (no los arregles): la bitácora no es atómica con la mutación (decisión transversal pendiente); el HTML publicado conserva el alt antiguo si se edita un medio después de publicar; la prueba de carrera de último admin de T08 no aísla el guard SQL. Si tus pruebas los confirman, repórtalos como defectos con su severidad.

## Instrucciones adicionales del coordinador
- **Cuota de Codex baja (~22 % libre, reinicio 17:04 CST):** escribe el checkpoint con frecuencia y haz commit de cada archivo de prueba en cuanto pase, para poder retomar si llegas al límite.
- T00 ya creó el lockfile: corre `pnpm install --frozen-lockfile` al empezar (store de pnpm compartido).
- Fuera de los archivos de tu alcance, **no edites** `package.json` (raíz ni de paquetes), `pnpm-lock.yaml`, `pnpm-workspace.yaml` ni configs fuera de tu alcance (`tsconfig*`, `eslint.config.*`, `wrangler*.jsonc`, `apps/web/**`, `scripts/check-architecture.mjs`…). Si los necesitas, marca bloqueo en tu checkpoint y avisa; el coordinador decide.
- No edites `docs/adr/**`, `PROYECTO.md`, `specs/**` (salvo tu checkpoint) ni archivos de otras tareas.
- Escribe el checkpoint **al iniciar** y después de cada avance verificable: rama, último commit, archivos sin commit, pruebas con resultado y hora (`scripts/sdd/now.sh`), bloqueo y siguiente acción concreta. Anota tu terminal (`echo $HC_TERMINAL_ID`) y el ID de sesión de Codex si lo ves.
- Commits locales acotados a tu alcance (Conventional Commits en español), identidad Git del usuario, **sin push y sin `Co-authored-by`**.
- Solo para `api:smoke`: `vite dev` en el puerto **5316** (anótalo) dentro del clon, y detenlo al terminar.
- Sin secretos en checkpoints, encargos ni commits; `.dev.vars` nunca se sube.
- Antes de avisar que terminaste, corre también `pnpm lint && pnpm typecheck` en tu worktree.
- Si `scripts/sdd/check.sh` aplica, usa la versión del worktree (ya corregida).

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin editar fuera del alcance.
- Al terminar o bloquearte: `hc send t1y "T16 implementer <estado>: specs/001-api-mvp/checkpoints/T16.md"`.
