# MEMORY.md — decisiones operativas vigentes

Decisiones que siguen vigentes entre features. Una línea por decisión, con fecha
(America/Mexico_City). Si una deja de valer, se tacha y se anota la que la reemplaza.
Decisiones de producto y arquitectura: `PROYECTO.md` §17 y `docs/adr/`.

## Flujo SDD

- **2026-11-26** — Git se inicializó en esta fecha; `main` tiene solo el commit con `PROYECTO.md` y `database.sql`. Todo lo demás entra por rama y PR.
- **2026-11-26** — Claude Code coordina (`claude --agent coordinator`); Codex CLI es el worker (planner, implementer, reviewer).
- **2026-11-26** — Herdr instalado = `hc` 0.1.22 (herdr-core) + `herdr-app`. No hay binario `herdr`: `herdr agent start/prompt/get/wait/read` y `pane split` se traducen según `docs/sdd-workflow.md` §5.
- **2026-11-26** — Codex se lanza con `codex --no-daemon` dentro de `hc run --bg --outlive-parent` y la config habitual del usuario (`~/.codex/config.toml`). No se cambian permisos.
- **2026-11-26** — Worktrees de tareas en `../fuerza-obradorista.worktrees/NNN-ID`, rama `feat/NNN-id-slug`; integración por `git cherry-pick` en serie sobre `feat/NNN-slug`.
- **2026-11-26** — Sin push ni PR automáticos. Sin `Co-authored-by` de agentes (preferencia del usuario en su `AGENTS.md` global de Codex).
- **2026-11-26** — El reviewer trabaja en el worktree del implementer, con este ya detenido, y solo escribe `checkpoints/ID-review.md`.
- **2026-11-26** — `specs/000-sdd-smoke/` es la prueba de humo del flujo (sin código de aplicación).
- **2026-11-26** — No había OpenCode en el repo al arrancar (`.opencode/`, `opencode.json[c]` ausentes); la integración global de OpenCode del usuario no se tocó.
- **2026-11-26** — Prueba de humo verificada con Codex real (`codex-cli 0.169.0`) en Herdr: checkpoint, pérdida simulada (`hc kill`) y recuperación desde sesión nueva sin discrepancias (`specs/000-sdd-smoke/`).
- **2026-11-26** — Los workers Codex usan también Concord por su configuración global (registran `start_work`/`finish_work`); no sustituye al checkpoint ni al tablero.

## Feature 001 — API del MVP

- **2026-11-26** — `feat/001-api-mvp` sale de `chore/sdd-bootstrap` (`83c789e`), no de `main`: al llevar a `main`, primero el PR de `chore/sdd-bootstrap` (spec 001, S-1).
- **2026-11-26** — Dependencias y scripts del monorepo solo los instala/define T00 (un único `pnpm-lock.yaml`). Una tarea posterior que necesite otra dependencia lo reporta como bloqueo; el coordinador decide (plan 001 §Propiedad de archivos).
- **2026-11-26** — Tope de 3 implementers Codex simultáneos más sus reviewers; con menos de ~15 % de cuota de 5 h no se abren implementers nuevos.
- **2026-11-26** — Cada worker corre `pnpm install --frozen-lockfile` en su worktree (store de pnpm compartido). Sin servidores `dev` en paralelo salvo T00/T05/T16, cada uno con puerto propio anotado en su checkpoint.
- **2026-11-26** — ADR iniciales ADR-0001…0031 en `docs/adr/` (índice `docs/adr/README.md`). Solo el coordinador escribe ADR; los de estado `supuesto` se aplican hasta que el usuario los confirme o reemplace (ADR-0001).
- **2026-11-26** — El usuario confirmó ADR-0015, 0017, 0019, 0022 y 0025 (ahora `aceptada`); `PROYECTO.md` §10.1 y §10.2 actualizados para coincidir.
- **2026-11-28** — T17: SvelteKit 3.4.1 + adapter-cloudflare 9.0.1 (la 2.x no corrige GHSA-3r8g-jcqq-3p5j). `hooks.server.ts` usa `env`/`waitUntil` de `cloudflare:workers` con `ctx` por petición (nota en ADR-0002). Queda 1 aviso moderado de esbuild vía drizzle-kit (no bloquea `--audit-level high`).
- **2026-11-28** — `scripts/sdd/check.sh` busca la herramienta retirada con `git grep --untracked` (respeta `.gitignore`; antes recorría `node_modules`).
- **2026-11-28** — `compatibility_date` fijado en 2026-08-22 (tope del workerd de `@cloudflare/vitest-pool-workers` 0.23.0); SvelteKit 3 / adapter 9 en `apps/web`.
- **2026-11-28** — Módulos: un repositorio puede leer (solo lectura) tablas de otro módulo desde `@fo/db` (p. ej. `user` para `UserSummary`), como ADR-0022 y T06; nunca importa el repositorio/servicio interno de otro módulo (salvo `getMediaByIds`) ni escribe en sus tablas.
- **2026-11-28** — Cuota de Codex: la barra solo muestra `⚠ 5h limit` a veces; la lectura fiable es el último `"rate_limits".primary` (`used_percent`, `resets_at`) en `~/.codex/sessions/AAAA/MM/DD/*.jsonl` más reciente. La ventana de 5 h se reinició hacia las 11:29 CST del 2026-11-28.
- **2026-11-28** — Pendiente de decisión del usuario: la bitácora no es atómica con la mutación (fallo de `audit_log` tras confirmar el cambio). ADR-0024 pide la misma petición, no transacción; si se quiere atomicidad, es un cambio transversal (`record` como sentencia para `db.batch`).
- **2026-11-28** — Slugs públicos (notas y álbumes): máximo **200** caracteres, incluido el sufijo `-N` (coincide con `publicSlugSchema` de T06). Se descubrió en la revisión de T12.
- **2026-11-28** — S-13 (supuesto del coordinador, reversible): `/api/auth/*` es una **lista blanca** con los endpoints del contrato de la spec (`POST sign-in/email`, `sign-out`, `two-factor/{enable,disable,verify-totp,verify-backup-code}`, `change-password`, `revoke-other-sessions`; `GET get-session`); el resto → 404. Motivo: la lista negra de T05 dejaba expuestos `update-user`, `revoke-sessions`, `generate-backup-codes`, etc. sin auditoría (revisión 1 de T16, R1). Revertir = añadir endpoints a la lista con su auditoría y pruebas.
- **2026-11-28** — El usuario pidió explícitamente subir el repo a `https://github.com/Draggodeidad/cms-fuerza-obradorista.git` (remoto `origin`). Excepción puntual a constitución V.4 / "sin push": se suben `main`, `chore/sdd-bootstrap` y `feat/001-api-mvp` (sin ramas de tareas). PR y merges a `main` siguen siendo decisión del usuario.
- **2026-11-28** — El usuario pidió explícitamente fusionar los PR #1 (`chore/sdd-bootstrap`) y #2 (`feat/001-api-mvp`) en `main`; se fusionan con merge commit (sin squash) para conservar los commits que citan los checkpoints. Las ramas se conservan.
- **2026-11-28** — Revisión del usuario del reporte 001 (17:40 CST). **T20 → opción A, solo para los servicios:** cada servicio guarda la mutación y su fila de `audit_log` en un único `db.batch` (transaccional en D1). Lo que ocurre dentro de Better Auth (login, `login_failed`, cierre de sesión, 2FA, cambio de contraseña y las llamadas de `users` a su API interna) no entra en ese batch: es un riesgo aceptado que se documenta en ADR-0024, y `PROYECTO.md` §7.4 deja de presentar la bitácora como "dispara y olvida".
- **2026-11-28** — **T21 → opción C con botón:** el HTML sigue generándose solo al guardar. Cuando `PATCH /api/admin/media/:id` cambia el texto alternativo de un medio usado en contenido publicado, la respuesta incluye esa lista, y una acción iniciada por el usuario vuelve a guardar ese contenido a través de su propio servicio. Queda auditado y no hay ciclo `media → posts` (ADR-0022 se respeta). El 409 que reciba un editor con la nota abierta debe explicar por qué.
- **2026-11-28** — S-13 (lista blanca de `/api/auth/*`) **confirmado** por el usuario, con esta regla: cada endpoint de Better Auth que se reabra lleva su auditoría y su prueba de permisos, no solo la entrada en la lista. Los endpoints del plugin admin siguen cerrados porque la gestión de usuarios va por `/api/admin/users` (ADR-0015).
- **2026-11-28** — Antes del frontend: una prueba mínima (spike) de Superforms + Formsnap + un componente de shadcn-svelte sobre SvelteKit 3.4.1 / Svelte 5, en su propia rama, sin integrarla a la API.
- **2026-11-28** — El aviso de esbuild en `pnpm audit --prod` no viene de `drizzle-kit` en `dependencies`, porque ya está en `devDependencies` de `@fo/db`. pnpm lo resuelve como *peer* opcional de `better-auth` (`better-auth>drizzle-kit>@esbuild-kit/…>esbuild@0.18`). Se corrige sin silenciar avisos o, si no se puede, se documenta.
- **2026-11-28** — El usuario pidió trabajar estas decisiones en una rama nueva (`feat/001-seguimiento`, desde `main`), con commits atómicos, y abrir un PR al terminar. Se autoriza el push de esa rama y el PR; el merge sigue siendo decisión del usuario.
- **2026-11-28** — El usuario pidió abrir ya el PR de `feat/001-seguimiento` con T20 (T20a–T20e) y T24, fusionarlo en `main` (merge commit, como #1 y #2) y actualizar `main` local. T20f, T21 y T23 siguen en una rama nueva desde `main` (`feat/001-seguimiento-2`) cuando se reinicie la cuota de Codex.

## 2026-11-28 22:58 CST (America/Mexico_City) — Frontend: shadcn-svelte ya no publica Form
- El registro actual de `shadcn-svelte@1.8.2` (estilo `nova`) no tiene el componente `form`. Se genera `field` y los envoltorios de Formsnap se copian de la documentación oficial (`/docs/forms`). Se aplica a la feature de frontend.
- `runed@0.35.1`, transitivo de bits-ui 2.22.0, declara el *peer* Kit 2. Hay que vigilarlo hasta que bits-ui suba a runed ≥ 0.38. Resultado del spike en `checkpoints/T23.md` de la rama `feat/001-t23-frontend-spike`.

## 2026-11-28 23:10 CST (America/Mexico_City) — Conclusión del spike de frontend (T23)
- **Éxito con reservas.** Superforms 3.1.0, Formsnap 2.1.0, shadcn-svelte 1.8.2 (Field + envoltorios oficiales), bits-ui 2.22.0 y Tailwind 4.3.5 funcionan sobre Kit 3.4.1, Svelte 5.59.2 y Vite 8.4.0. La prueba HTTP del formulario pasa 5/5.
- La feature de frontend hereda tres ajustes: `alias $lib` explícito en Kit 3, `zod4(schema, { config: { io: 'input' } })` y fijar las versiones exactas después del CLI. Para quitar el aviso de dependencia par de runed, `overrides` a `runed@0.38.0`, validado solo en parte.
- **Pendiente:** verificación en navegador (teclado e hidratación). Detalle en ADR-0031 §Nota y en la rama `feat/001-t23-frontend-spike` (`8297fcc` base, `8f333c9` override de runed), que no se integra.

## 2026-11-29 00:41 CST (America/Mexico_City) — Merge del PR #4 autorizado
- Petición explícita del usuario: "fusiona el PR #4 y actualiza main". Se fusiona con merge commit, como el #3. La rama `feat/001-t23-frontend-spike` sigue solo en local.

## 2026-11-29 01:21 CST (America/Mexico_City) — Feature 002: despliegue en Cloudflare
- Rama `feat/002-despliegue-cloudflare` desde `main` (`9f8c39a`). El usuario autoriza: commits atómicos, push y PR al terminar, y crear los recursos de staging tras confirmar su login. **Preguntar** antes de crear algo de producción. Primer deploy a producción solo con su OK explícito, y el merge solo cuando lo pida.
- Nombres (U-1): Workers `fuerza-obradorista-staging` / `fuerza-obradorista`; D1 iguales; R2 `fuerza-obradorista-media-staging` / `fuerza-obradorista-media`. *Location hint* `wnam`.
- Plan gratuito de Workers por ahora (ADR-0034); D-A8 queda suspendida hasta que el usuario decida. Staging usa las claves públicas de prueba de Turnstile; producción, el widget real.
- Flujo: PR solo comprueba; `main` → staging; producción con `workflow_dispatch` y environment protegido (ADR-0032). Respaldo con `age` en artifacts de 90 días, token propio con solo D1 Edit y environment `backup` (ADR-0033). R2/rclone pendiente.
- El smoke de deploy deja una fila `login_failed` (correo `deploy-smoke@invalid`) y un contador de `rate_limit` por corrida (U-9). El `api:smoke` completo se corre solo a mano contra staging.
- Los builds para deploy van siempre con `CLOUDFLARE_ENV=<entorno>`: `wrangler deploy --env` no corrige un build hecho para otro entorno (el adapter 9 aplana la config).

## 2026-11-29 11:58 CST (America/Mexico_City) — Feature 002: decisiones de la implementación
- `pnpm <script> -- <args>` repite los argumentos en su salida (`$ …` y `ERR_PNPM_RECURSIVE_EXEC_FIRST_FAIL`), incluso con `--silent`. Ningún script puede evitarlo: las credenciales van solo por variables de entorno o por prompt, nunca como argumento (documentado en `docs/operacion/despliegue.md`).
- En `vite dev`, los archivos de `apps/web/static/` no pasan por el hook ni por `_headers`. El noindex de desarrollo lo pone el plugin `devNoindex` de `vite.config.ts` (T11). Para `pnpm dev` con secretos ficticios sin escribir `.dev.vars`: `CLOUDFLARE_INCLUDE_PROCESS_ENV=true` y las variables en el entorno del proceso.
- `pnpm test:deploy` corre todas las pruebas Node en un `node --test`, que aísla cada archivo en su propio subproceso; las pruebas pueden depender de ese aislamiento (p. ej. `process.chdir` en `dev-headers.test.mjs`). Vitest de `packages/server` también descubre `scripts/*.test.ts`: `seed-admin.test.ts` se omite allí a propósito.
- Las acciones de GitHub se fijan por SHA completo con comentario de versión (checkout v7.0.1, pnpm/action-setup v6.1.1, setup-node v7.1.0, upload-artifact v7.0.2), y actionlint 1.7.7 con SHA256 en `scripts/check-workflows.sh`. Con T05, el check requerido pasa a llamarse `CI / checks / checks`: el usuario ajusta la protección de rama.
- Comandos D1 remotos con el binding `DB --env <entorno>` usan el ID de `wrangler.jsonc`: antes de T10/T09 apuntan al relleno. Para consultar el recurso real, usar el nombre de la D1 sin `--env`.

## 2026-11-29 16:02 CST (America/Mexico_City) — E4: el usuario delega la configuración de Cloudflare y GitHub
- Petición explícita del usuario: el coordinador puede usar su acceso a Cloudflare (MCP) y a 1Password para obtener los API tokens, y configurar los environments, secretos y variables de GitHub Actions. Solo staging, backup y la protección de production; los secretos de producción siguen esperando el OK de producción (E3).
- Regla: los valores de los tokens y secretos nunca se escriben en el repo, en los checkpoints ni en la salida. Pasan por stdin (`gh secret set`, `wrangler secret put`) o desde un `.env` montado por 1Password fuera del repo.
- Tokens de cuenta que creó el usuario (los ID son públicos): `fo-deploy-staging` (`4c0e21ae…`, D1 Write + Workers Scripts Write) y `fo-backup` (`fe87b5c6…`, D1 Write), ambos solo para la cuenta `4d4a7818…` y con vencimiento el 2027-11-30.
- `main` no tiene protección de rama (GitHub responde 404); el repo es público.

## 2026-11-29 18:25 CST (America/Mexico_City) — E3: OK explícito para crear los recursos de producción
- El usuario eligió «Sí, crea y despacha T09» (AskUserQuestion): D1 `fuerza-obradorista` y R2 `fuerza-obradorista-media` en WNAM, widget real de Turnstile para `fuerza-obradorista.worker-menu-max.workers.dev`, secretos del Worker de producción y T09. **No** autoriza todavía `PRODUCTION_READY` ni el primer deploy de producción: siguen esperando su OK aparte.
- PR #5 (`feat/002-despliegue-cloudflare` → `main`) abierto por el coordinador, según la autorización de push y PR. El merge, solo cuando el usuario lo pida.

## 2026-11-29 18:40 CST (America/Mexico_City) — Merge del PR #5 autorizado
- Petición explícita del usuario: «haz el merge del PR #5 y sigue el deploy». Merge commit (sin squash), como #1–#4. El merge dispara el primer deploy de staging por CI. Producción sigue sin `PRODUCTION_READY`.

## 2026-11-29 18:50 CST (America/Mexico_City) — E7: OK explícito para el primer deploy de producción
- Petición del usuario: «lanza el respaldo de staging, y production ok despliegala». El coordinador crea la variable de repo `PRODUCTION_READY=true`, despacha `deploy-production.yml` desde `main` y aprueba el environment `production` con la sesión `gh` del usuario, que es el revisor obligatorio. `BACKUP_PRODUCTION_ENABLED` sigue sin crear hasta verificar un respaldo de producción.

## 2026-11-29 18:58 CST (America/Mexico_City) — Respaldo manual de producción y T12 autorizados
- Petición del usuario: «sí, abre la tarea y lanza el respaldo de producción». El primer respaldo de producción va manual (`backup-d1.yml`, `environment=production`); `BACKUP_PRODUCTION_ENABLED` se activa solo después de que el usuario descifre el artifact.
- T12 (seguimiento): esperar a que `/api/health` responda (con tope) antes del smoke en `ci.yml` y `deploy-production.yml`. Va en `feat/002-despliegue-cloudflare`, que sigue como rama de integración tras el merge del PR #5, y llega a `main` en un PR nuevo cuando el usuario lo pida.

## 2026-11-29 20:11 CST (America/Mexico_City) — PR y merge de T12 autorizados
- Petición explícita del usuario: «abre el PR de T12 y haz el merge». PR desde `feat/002-despliegue-cloudflare` (T12 y los registros posteriores al PR #5) hacia `main`, con merge commit. El merge vuelve a desplegar staging por CI.

## 2026-11-29 21:42 CST (America/Mexico_City) — E6: admins de staging y api:smoke (por petición del usuario)
- El usuario pidió que el coordinador cree el admin de staging y corra `api:smoke`. `api:smoke` cambia la contraseña y activa 2FA con un TOTP que no guarda, así que la cuenta usada queda inutilizable. Decisión: dos admins en staging. (1) El del usuario, con su correo y una contraseña temporal aleatoria (`must_change_password`; el smoke no la toca). (2) `api-smoke@fuerza-obradorista.invalid`, desechable, solo para `api:smoke`. Las credenciales se generan en local y van a `~/.config/fuerza-obradorista/staging-admins.env` (0600, fuera del repo), sin imprimirse.

## 2026-11-29 21:46 CST (America/Mexico_City) — E6/E7: el usuario delega el descifrado de respaldos y el ensayo de Time Travel
- Petición del usuario: «haz el ensayo de Time Travel en staging, también crea el widget de turnstile, también descifra los respaldos». El coordinador descifra en un temporal privado (`umask 077`, `trap`), imprime solo conteos de sentencias (ningún dato) y borra el SQL. Con los dos respaldos verificados, activa `BACKUP_PRODUCTION_ENABLED=true`, como se acordó. El ensayo de Time Travel usa una tabla sintética `_ensayo_time_travel` en staging, sin tocar datos de la app, siguiendo `docs/operacion/restauracion.md`.

## 2026-11-29 22:13 CST (America/Mexico_City) — Plan gratuito: optimizar en lugar de pagar (feature 003)
- El usuario: «empieza midiendo la CPU y después haz lo que veas más viable… todo es para no pagar… la usará una sola persona, un solo admin». Se queda en Workers Free; scrypt no se toca. La feature 003 baja el CPU de las rutas frecuentes. Workers Paid queda como plan B si aparece 1102 en los logs.
- La rama `feat/003-rendimiento-plan-gratuito` sale de la punta de `feat/002-despliegue-cloudflare` (los registros posteriores al PR #6 todavía no están en `main`); su PR los lleva.

## 2026-11-29 22:20 CST (America/Mexico_City) — Enmienda de la constitución II.4 (decisión del usuario)
- El usuario eligió «Sí, aclara II.4» (AskUserQuestion, feature 003). II.4 pasa a decir «sin estado de petición en el módulo»: el router de Hono, sin `env` ni datos de petición, puede reutilizarse por isolate. `env`, Drizzle, Better Auth, el usuario y los datos de cada petición se siguen creando por petición. ADR-0035 (aceptada), con aclaraciones en ADR-0003 y `PROYECTO.md` §7.4. Motivo: medición de CPU del plan gratuito (ADR-0034, actualizada).
- Spec 003, pregunta 2 del planner (decisión del coordinador): `/api/health` y las rutas `/api/*` que no son admin ni auth dejan de resolver la sesión, así que ya no renuevan la cookie de sesión. La renovación sigue en `/api/admin/*`, que es lo que usa el panel. CA-4 se aclara en consecuencia.

## 2026-11-29 23:10 CST (America/Mexico_City) — Push, PR y merge de la feature 003 autorizados
- Petición explícita del usuario: «sí, haz el push, el PR y el merge». PR desde `feat/003-rendimiento-plan-gratuito` hacia `main`, con merge commit como #1–#6. Lleva también los registros de la 002 posteriores al PR #6. El merge despliega staging (M1).

## 2026-11-29 23:27 CST (America/Mexico_City) — Inventario de pantallas al repo
- Petición explícita del usuario: «súbelo al repo, reformatéalo y únelo a main». `docs/frontend/inventario-pantallas.md` (actualizado al commit de API `03e75c8`) se formatea con Prettier y llega a `main` por un PR desde la rama `docs/frontend-inventario`, con merge commit. El PR lleva también el registro de cierre de la feature 003 (`0d0100e`).

## 2026-11-30 00:15 CST (America/Mexico_City) — Feature 004: frontend del MVP (planeación)
- El frontend es la feature **004** (el encargo decía 002; decisión del usuario: 004, porque 002 y 003 existen). Rama `feat/004-frontend-mvp` desde `main` (`f8b2bf7`). Planeación sin push; ejecución con `specs/004-frontend-mvp/prompt-maestro.md`.
- Decisiones del usuario: carril api con **TA1** `listCategories()`; la destacada se quita de las recientes en el frontend; `robots.txt` abre solo a `facebookexternalhit`, `Facebot`, `Twitterbot` y `WhatsApp` (sin `/admin` ni `/api`) y `noindex` no cambia; `og:image` es la portada completa (sin recorte).
- Reglas: dependencias solo en T01 o en un `fix` serial; puertos dev 5200+NN y preview 5400+NN; evidencia JPEG en `specs/004-frontend-mvp/evidence/TNN/`; panel con `ssr = false` y público con `csr = false` por defecto (CPU, ADR-0034).
- `apps/web/AGENTS.md` no se carga solo en Codex (el cwd es la raíz): los encargos ordenan leerlo. Las skills se leen por ruta absoluta (`docs/frontend/skills.md`).
- Lighthouse omite solo `is-crawlable` mientras haya `noindex`. `scripts/sdd/*` sirven para la 004 sin cambios.

## 2026-11-30 22:15 CST (America/Mexico_City) — Lectura de la cuota de Codex
- Lectura en vivo, sin gastar ni abrir la interfaz: enviar `initialize`, `initialized` y `account/rateLimits/read` (JSON-RPC, una línea cada uno) a `codex app-server` por stdin. La de `~/.codex/sessions` puede estar atrasada.
- No abrir Codex sin encargo para luego mandarle `/status`: puede arrancar con el diálogo de actualización y el `Enter` de `hc send` lo acepta. Los lanzamientos con encargo no mostraron ese diálogo.

## 2026-11-30 23:46 CST (America/Mexico_City) — Enviar texto a un Codex vivo
- Antes de cada `hc send` a Codex: leer la cuota y `hc read <t> --lines 15`. Con poca cuota (o al arrancar sin encargo) Codex puede tener abierto un diálogo (cambio de modelo, actualización) y el `Enter` de `hc send` lo acepta; `hc get` lo muestra como `idle`. Si la respuesta trae `started: false`, no reenviar: leer la pantalla.
- Con menos de 15 % de las 5 h, los cambios no se piden a la sesión viva: se deja el encargo por escrito y se lanza un Codex nuevo tras el restablecimiento.
- Los encargos largos a una sesión retomada se parten en bloques con commit y con «avisa solo al final»: T04 paró dos veces sin bloqueo real.

## 2026-12-01 12:15 CST (America/Mexico_City) — Feature 004: cuota y CSP
- `account/rateLimits/read` también trae `accountId`: compararlo con la lectura anterior. El 2026-12-01 el usuario cambió la cuenta de Codex a media sesión y los porcentajes no eran comparables. El umbral del 15 % se aplica a las 5 h y a la semanal; trabajar por debajo lo decide el usuario, caso por caso.
- CSP del panel (ADR-0036): Zod va con `jitless` en el navegador y no se usa el PIN de Bits UI, que inyecta `<style>` (T15 y T17 usan `ui/input`). Los E2E con `--grep` necesitan `FO_TASK=TNN`; para el build, `FO_PREVIEW=1 --project=preview`.
- Un desborde horizontal en móvil hace que el bloqueo de scroll de Bits UI recoloque la página al abrir una capa y saque el menú de la pantalla: ante un fallo así, medir antes `documentElement.scrollWidth`.

## 2026-12-02 05:52 CST (America/Mexico_City) — Frontend 004: E2E en la raíz y ritmo de Codex
- Con un patrón (`t13-`), `playwright.config.ts` deduce `FO_TASK` y arranca la raíz en otro puerto. El `.dev.vars` de la raíz confía en el 5200, así que `global-setup` recibe 403 (origen). En la raíz, las corridas filtradas llevan `FO_TASK=T00`.
- Seis procesos Codex a la vez gastaron el 38 % de la ventana de 5 h en ~15 minutos. Tope práctico: 3 procesos en total (implementers más revisores).
- Los E2E esperan `{ timeout: 30_000 }` tras cada navegación: en la raíz, la primera compilación de Vite tarda 3–6 s y con carga alta más.

## 2026-12-02 11:36 CST (America/Mexico_City) — Frontend 004: carga, límite de sesión y encargos
- Con procesos Codex activos (carga media de 30 o más), la suite E2E de la raíz con 12 workers da fallos de primera navegación por el tiempo de 5 s. Se valida con `FO_TASK=T00 pnpm --filter @fo/web test:e2e --workers=4`, y los fallos se repiten aislados antes de culpar a la tarea.
- El `fetch` del servidor de SvelteKit no reenvía `cf-connecting-ip`. Sin IP, Better Auth usa un cubo compartido (100 cada 10 s) para todas las lecturas de sesión del SSR. T39 lo resuelve con `handleFetch` en `hooks.server.ts`. Una ruta nueva que llame a `/api/` desde el servidor debe pasar por ese `fetch`.
- Antes de pedir algo en un encargo, contrastarlo con CA, ficha del inventario y `docs/api`. T08 se bloqueó por un «orden en la URL» que no existía en la API, y T07 por una fachada clara que contradecía `DESIGN.md`.
- Un worker puede cortar su turno sin causa y avisar «interrumpido» (T11). Antes de retomar, revisar la sesión en `~/.codex/sessions`; si no hubo mensaje externo, basta con `hc send` para que continúe.

## 2026-12-02 15:53 CST (America/Mexico_City) — Frontend 004: `/dev/ui` compartido y cuota
- Todas las demos viven en la misma página `/dev/ui`, que carga las secciones `t*.svelte` por glob. Un E2E con localizador a nivel `page` (`page.getByRole('option', …)`) pasa en la rama y falla al integrar otra tarea con un control homónimo: T08 chocó con el `<select>` «Estado» de T14. Los encargos piden acotar cada localizador a la sección `#tNN` o al diálogo o listbox abierto, sin `.first()`.
- Con 3 procesos Codex, la ventana de 5 h pasó de 0 % a 100 % en ~32 min (unos 3 % por minuto). Conviene empezar cada ventana por el camino crítico y por los cierres pequeños (arreglos, rondas de cambios) antes que por tareas L.
- Los cambios pequeños tras una segunda revisión (pocas líneas, verificados por el coordinador con diff y pruebas) se integran sin tercera revisión completa; queda anotado en el checkpoint.

## 2026-12-04 12:20 CST (America/Mexico_City) — Frontend 004: reanudación y encargos preparados
- Herdr pasó a `hc` 0.1.23; `run --bg --outlive-parent --name --cwd` y `send --if` siguen igual (`dispatch.sh` sin cambios). Codex muestra el aviso de actualización 0.169 → 0.174 al arrancar con encargo, sin bloquear.
- Los encargos de T30–T35 se redactaron el 2026-12-03 13:01, antes de decisiones posteriores: al despacharlos, contrastarlos con los componentes compartidos actuales. T31 se bloqueó por `article-view` (categoría sin enlace, portada sin `responsive-image`) y T33 por un «slug viejo → 301» que los álbumes no tienen (CA-51 aclarado: el 301 es solo de notas).

## 2026-12-04 12:54 CST (America/Mexico_City) — Frontend 004: ritmo de cuota (petición del usuario)
- El usuario pidió «optimiza el ritmo para no gastar tan rápido la cuota» y cambió la cuenta de Codex a `ea0fefbd…`. Con 3 procesos, una ventana de 5 h duró ~30 min.
- Reglas desde ahora: **máximo 2 procesos Codex** (implementers más reviewers). Los workers **no** corren la suite E2E completa: corren sus pruebas de tarea y las globales baratas (`check`, lint, typecheck, `check.sh`, presupuesto si aplica); la suite completa la corre solo el coordinador al integrar. Salidas largas siempre filtradas (`| tail -n 40` o `grep -E 'passed|failed|✘'`).
- Arreglos S (`fix`, rondas de cambios pequeñas) los verifica el coordinador sin reviewer, como ya se hacía. Reviewer solo para tareas M o L, y con pruebas acotadas a la tarea.
- Lighthouse solo en las rutas que lo exigen (CA-47: `/` y `/notas/[slug]`); no en el resto.
- El modelo de Codex no se cambia sin decisión del usuario (el diálogo ofrece `gpt-6-luna`).

## 2026-12-04 13:55 — Páginas públicas sin hidratación (ADR-0037)
- Hidratar una página pública completa con SvelteKit cuesta ~60 KB gzip y ~1 s de LCP simulado (Lighthouse móvil). Si una página pública solo necesita interacciones puntuales, va con `csr = false` y un módulo de mejora propio compilado por Vite (`$lib/enhance/**`), cargado con `<script type="module" src>` del mismo origen. Precedente: S-03 (T31).
- El LCP observado en local es engañoso (194 ms en S-03); el criterio es el simulado de `lighthouse.sh`.

## 2026-12-04 17:37 — Pánico de Codex al despachar (exit 101)
- Codex cae al arrancar con «index outside of buffer» (ratatui) cuando `dispatch.sh` coloca el panel (`herdr-app do terminal.keep`) mientras Codex dibuja a más ancho. Si se repite: relanzar con la misma tarea de `dispatch.sh` vía `hc run` y colocar el panel ~12 s después. Corregir `dispatch.sh` queda pendiente (requiere decisión del usuario sobre las herramientas SDD).

## 2026-12-04 23:47 CST (America/Mexico_City) — Antigravity como tercer worker
- Petición del usuario: sumar Antigravity (`agy`) a los workers para abrir más terminales. Modo de permisos: **`auto`** (decisión del usuario). Lanzamiento y reglas en `docs/sdd-workflow.md` §1 y §5.
- Reparto acordado: `agy` para tareas de UI o con mucho contexto y para la segunda revisión de entregas de Codex; Codex sigue con su tope de 2 procesos por cuota. Nunca dos agentes en la misma tarea.
- El handoff de `agy` va en `specs/NNN-slug/handoff/agy-ID.md` (archivos cambiados, comandos y resultados, dudas abiertas). La integración no cambia: `cherry-pick` en serie sobre la rama de la feature.

