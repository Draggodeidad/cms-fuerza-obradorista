# 002 — Despliegue en Cloudflare · Plan

- Fecha: 2026-11-29 01:18 CST (America/Mexico_City)
- Autor: planner Codex (`PLAN`) · revisión pendiente del coordinador
- Spec: `specs/002-despliegue-cloudflare/spec.md`, incluidas U-9 y U-10 confirmadas durante la investigación.
- Base examinada: `98ba82b`; punta inicial del despacho `989c4c7`.
- Alcance de este documento: propuesta de implementación. No se han creado recursos, leído secretos, desplegado, hecho commits ni modificado código.

## Contexto del código actual

| Evidencia | Situación e implicación |
|----------|-------------------------|
| `apps/web/package.json:14`, `apps/web/vite.config.ts:1` | SvelteKit 3.4.1, adapter-cloudflare 9.0.1 y Wrangler 4.169.0, ya fijados; no se necesitan dependencias npm nuevas. La configuración vive en Vite; no hay svelte.config.js. |
| `apps/web/wrangler.jsonc:4`, `:33`, `:57` | Hay assets y bindings locales, staging y production, pero faltan URL/IDs reales y el nombre de producción contradice U-1. No hay `main` en la fuente: con adapter 9 es correcto. |
| `apps/web/src/hooks.server.ts:5` | Construye Hono y contexto por petición para `/api/*` y `/media/*`; las demás respuestas salen de `resolve`. Falta noindex. |
| `packages/server/src/app.ts:31`, `packages/server/src/http/security-headers.ts:3` | Middleware común en todas las rutas Hono, incluidos medios y errores; sitio adecuado para la cabecera. `/api/health` responde `{status:"ok"}` directamente (`app.ts:38`). |
| `packages/server/scripts/seed-admin.ts:13`, `:61`, `:82`, `:92`, `:115` | Seed solo local, sin argumentos, email/password por entorno o prompt oculto; rechaza existente y usa `createAuth().api.createUser`. Conservaremos esa rama local y sus mensajes seguros. |
| `packages/server/src/auth/better-auth.ts:75`, `:80`, `:109`, `:129` | URL, trusted origins, cookies HTTPS y Turnstile se construyen desde deps por petición. Rate limiting en D1. No se permite convertir staging en un bypass de auth. |
| `packages/server/src/auth/handler.ts:14`, `:93` | El POST fallido de login registra `login_failed` aun con JSON vacío. U-9 acepta esa escritura; no se toca auth. |
| `scripts/api-smoke.mjs:70`, `:148`, `:168`, `:381` | Smoke existente autentica, cambia contraseña, configura 2FA y modifica contenido. Debe seguir manual y restringido operativamente a staging; no sirve como smoke de deploy. |
| `.github/workflows/ci.yml:3`, `:11`, `:16` | PR/push main ejecutan checks; concurrency actual cancela el workflow completo. Debe cambiarse antes de añadir migraciones/deploy. |
| `package.json:12`, `:18`, `.gitignore:1` | Build/checks/scripts locales existentes; `.dev.vars` ignorado, pero no sus variantes `.dev.vars.*`. Ampliar el ignore preservando `.dev.vars.example`. |
| `MEMORY.md`, sección Feature 001; ADR-0005/0006/0017/0026/0027/0029 | Mantener compatibility_date fijada, workers.dev, formato BA y logs sin secretos. U-2/U-8/U-10 son decisiones explícitas que el coordinador debe reflejar en ADR antes de integrar. CSP de páginas sigue pendiente de frontend según ADR-0026. |

Se revisaron también `PROYECTO.md` §2.3, §12.2, §14, §16.4, §18 y §19 y los esquemas/migraciones de auth. Las instrucciones vigentes del usuario prevalecen sobre las partes anteriores de esos documentos que U-2/U-8/U-10 sustituyen.

### Comprobaciones realizadas por el planner

Todas locales; las salidas dry-run están fuera del repo. Los IDs falsos actuales no se validan contra Cloudflare con dry-run.

| Comando, en este orden | Resultado |
|------------------------|-----------|
| `pnpm build` | PASS; genera Worker, assets y configuración redirigida. |
| `pnpm --filter @fo/web exec wrangler deploy --dry-run --env staging --outdir /tmp/fo-002-plan-staging-after-build` | PASS **con bindings locales**: `--env staging` no transforma un build local ya aplanado. |
| `CLOUDFLARE_ENV=staging pnpm build` y luego `pnpm --filter @fo/web exec wrangler deploy --dry-run --env staging --outdir /tmp/fo-002-plan-staging-selected` | PASS; bindings y vars staging. |
| `CLOUDFLARE_ENV=production pnpm build` y luego `pnpm --filter @fo/web exec wrangler deploy --dry-run --env production --outdir /tmp/fo-002-plan-production-selected` | PASS; bindings y vars production actuales, aún de relleno. |
| `wrangler d1 create/export/time-travel info/time-travel restore --help`, `wrangler r2 bucket create --help` | Sintaxis contrastada con Wrangler instalado; sin llamadas a cuenta. |
| `command -v actionlint`, `command -v go` | Ninguno disponible en PATH. No se instaló software ni se cambió lockfile. |
| `pnpm --filter @fo/server test -- test/auth/auth.test.ts` | PASS, 1 archivo y 23 tests; incluye rechazo captcha y auditoría existentes. |
| API local `unstable_readConfig` con config fuente, env staging y redirección deshabilitada | Selecciona fuerza-obradorista-staging incluso tras build production; sin cuenta. |

Un primer dry-run coincidió con el build aún en curso y encontró `output/client` ausente; se descartó esa ejecución y se repitió después. No es evidencia de un defecto del adapter.

## Diseño

### 1. Build, configuración y despliegue por entorno

**No añadir `main` al wrangler.jsonc fuente.** Evidencia instalada: `apps/web/node_modules/@sveltejs/adapter-cloudflare/config.js:39-50` inyecta su entry; `utils.js:60-78` rechaza `main` que apunte a `.svelte-kit/cloudflare`. `index.js:50-79` genera `client/` y `worker/index.js`; `:139-163` escribe `worker/wrangler.json` con `main: "index.js"`, `assets.directory: "../client"` y actualiza `.wrangler/deploy/config.json`. Esos archivos son ignorados, no fuente que editar ni commitear.

En `apps/web/wrangler.jsonc` mantener `assets.binding: "ASSETS"` y quitar el `assets.directory` fuente obsoleto; el plugin/adapter lo resuelve. Mantener `compatibility_date` actual sin actualizarla y `nodejs_compat`, observability activada. En cada entorno remoto explicitar `workers_dev: true`, `preview_urls: false` y nombres U-1; sin dominio/rutas de zona ni preview deploy. Usar `assets.run_worker_first: ["/api/*", "/media/*"]` para reservar las rutas dinámicas, dejando los demás assets directos con `_headers` (§3).

Repetir **completos por entorno** `d1_databases` (DB, nombre, ID, migrations_dir), `r2_buckets` (MEDIA, bucket_name) y las cuatro `vars`: no son heredables. Los secretos se cargan por entorno con `wrangler secret put`, nunca en `vars` ni en el build. `assets`, flags, fecha y observabilidad son heredables. Conservar configuración local y su DB/persistencia actuales. [Configuración Wrangler](https://developers.cloudflare.com/workers/wrangler/configuration/).

Build siempre seleccionado antes del deploy:

```bash
CLOUDFLARE_ENV=staging pnpm build
pnpm --filter @fo/web exec wrangler deploy --dry-run --env staging --outdir /tmp/fo-staging-dry-run
# En CI, tras checks y migración de staging:
pnpm --filter @fo/web exec wrangler deploy --env staging
```

Producción usa `CLOUDFLARE_ENV=production` y `--env production`. Un build genérico de los checks no se reutiliza para deploy. El job de deploy reconstruye el mismo SHA con su entorno. No usar `--config wrangler.jsonc` en deploy para eludir la redirección; sí en comandos D1 cuando corresponda seleccionar la fuente. Añadir verificación local del build generado: nombre esperado, DB ID esperado, bucket esperado, URLs correctas y `main` existente; detectar equivocación antes de tocar la cuenta. [Selección de entorno en build](https://developers.cloudflare.com/workers/vite-plugin/reference/cloudflare-environments/).

URLs: `PUBLIC_SITE_URL`, `BETTER_AUTH_URL`, `MEDIA_BASE_URL` iguales al origen HTTPS real de cada Worker, sin barra final/ruta. Staging conserva la site key pública de `.dev.vars.example:2`; producción usa la site key real entregada por el usuario. Regenerar `apps/web/src/worker-configuration.d.ts` con `pnpm --filter @fo/web types`; no inyectar secretos reales para generar tipos.

**Entrega en dos etapas:** T01 rellena staging con ID/subdominio reales entregados en su encargo; producción conserva temporalmente su sección pendiente, sin ejecutar nada ahí. T09, después del OK y los datos de producción, sustituye todos sus rellenos y regenera tipos. No quitar IDs para provocar autoprovisionamiento. CA-1 completa exige ambos entornos reales y se verifica tras T09; staging puede desplegarse antes. `PRODUCTION_READY` queda sin habilitar hasta esa segunda etapa. La feature no se declara terminada mientras CA-13 esté pendiente.

### 2. Recursos y migraciones

Propuesta: `wnam` para ambas D1 y, por coherencia, buckets R2. Es una elección geográfica reversible del plan para México, **no una medición de latencia ni una garantía de país**. Cloudflare identifica wnam como Norteamérica occidental y enam como oriental, y solo promete aproximar la preferencia; no publica una equivalencia México → región. El coordinador registra el hint pedido y región efectiva de `d1 info`. No confundir hint con jurisdicción. [Ubicación D1](https://developers.cloudflare.com/d1/configuration/data-location/).

Comandos del **coordinador**, tras confirmación del login, desde la raíz; no son tareas de implementer:

```bash
pnpm --filter @fo/web exec wrangler d1 create fuerza-obradorista-staging --location wnam --no-update-config
pnpm --filter @fo/web exec wrangler r2 bucket create fuerza-obradorista-media-staging --location wnam --no-update-config
# Solo después del OK explícito para crear producción:
pnpm --filter @fo/web exec wrangler d1 create fuerza-obradorista --location wnam --no-update-config
pnpm --filter @fo/web exec wrangler r2 bucket create fuerza-obradorista-media --location wnam --no-update-config
```

`--no-update-config` evita escrituras fuera de la tarea de config; Wrangler instalado admite `--update-config` booleano. Entregar IDs y subdominio públicos a T01/T09. Buckets sin r2.dev público. No hay SQL/schema nuevo: las migraciones existentes son la fuente.

Scripts raíz:

```text
db:migrate:staging = pnpm --filter @fo/web exec wrangler d1 migrations apply DB --remote --env staging
db:migrate:prod    = pnpm --filter @fo/web exec wrangler d1 migrations apply DB --remote --env production
```

Comprobación operativa: `pnpm --filter @fo/web exec wrangler d1 info DB --env staging` y `pnpm --filter @fo/web exec wrangler d1 migrations list DB --remote --env staging`; repetir para producción solo autorizada. Ejecutar migraciones antes del deploy y no modificar ninguna aplicada. Una migración debe seguir siendo compatible con el Worker que aún sirve tráfico; rollback de Worker no revierte D1.

### 3. Noindex en las tres rutas de respuesta

1. **SvelteKit:** en `hooks.server.ts` envolver la respuesta final de `resolve(event)` con un `Response` nuevo si sus headers son inmutables y hacer `headers.set('X-Robots-Tag', 'noindex')`. El camino Hono mantiene su propia protección. Sin estado mutable de módulo ni inspección de hostname para decidirlo: se aplica también local, hasta la checklist de dominio.
2. **Hono:** ampliar `securityHeaders()` con un middleware que establezca noindex después de `await next()`, preservando `secureHeaders` y los headers del contexto incluso en 400/401/403/404/500. Cubre `/api/*`, auth con su envelope BA, `/media/*`, 200/304/404 de medios y permisos. No cambiar CSP ni cuerpos de error.
3. **Static Assets:** crear **`apps/web/_headers`**, no `static/_headers`:

   ```text
   /*
     X-Robots-Tag: noindex
   ```

   El adapter 9 rechaza `_headers` en `static` (`index.js:35-39`), copia el de la raíz a `client/_headers` (`:116-124`) y agrega sus reglas `_app` (`:233-246`). La cabecera puede contener directivas repetidas por combinación de reglas; verificar que incluya el token noindex. No sustituir con `run_worker_first: true`: el entry del adapter puede devolver ASSETS antes de llegar al hook (`files/worker.js:62-75`) y además cobraría cada asset como invocación. `_headers` protege también assets servidos sin Worker. [Headers de Static Assets](https://developers.cloudflare.com/workers/static-assets/headers/).

Crear **`apps/web/static/robots.txt`** con `User-agent: *\nDisallow: /\n`, MIME text/plain; el build lo copia y `_headers` lo protege. Archivo estático suficiente, sin ruta nueva, DB ni globals. Se prueba en Vite dev y en el bundle con Static Assets.

Pruebas: suite Hono para éxito/error/auth/media; prueba Node del hook con deps/resolve falsos; prueba HTTP del build mediante `createTestHarness` de Wrangler con bindings **locales**, secretos efímeros de prueba y remote bindings deshabilitados. Verificar `/`, robots, asset real leído del manifiesto y su HEAD/304, API 200/404, `/media/<clave-inexistente>`, más un medio insertado en R2 local. Las pruebas Node nuevas de scripts se incorporan a `pnpm test` en T01. [Harness local Wrangler](https://developers.cloudflare.com/workers/wrangler/api/). Las páginas de fallo de la plataforma (1102, Worker no disponible) no pasan por código propio y no permiten garantizar esa cabecera: se registra como límite operativo, no se oculta el fallo.

### 4. Primer admin con destino explícito y sin secreto remoto

Interfaz única: `DB_SEED_TARGET=local|staging|production`; ausente → local. Rechazar vacío explícito, valores desconocidos y **todos** los argumentos (también `--email`, `--password`, `--env`); los destinos tampoco se infieren de `CLOUDFLARE_ENV` ni del último build. Credenciales siguen solo `ADMIN_EMAIL`/`ADMIN_PASSWORD` o prompt oculto. Mostrar el destino antes de pedirlas, sin imprimir email/password. Local mantiene `getPlatformProxy` con `remoteBindings:false`, persistencia actual y validación del secreto local.

**Elegir `getPlatformProxy` con un binding DB remoto para el remoto.** No se modifica `remote:true` en la configuración de desarrollo. El operador autentica Wrangler con su login; los tests nunca abren esa sesión. Se descarta generar SQL con valores concatenados: `PROYECTO.md` §14 exige parámetros con Drizzle, y el archivo temporal añadiría material sensible y trabajo de escape. La sesión de proxy remoto es distinta de desplegar la aplicación.

Evidencia sobre el hash instalado:

- `packages/server/node_modules/better-auth/dist/plugins/admin/routes.mjs:193-211`: createUser comprueba existente, llama `ctx.context.password.hash(password)`, crea `user` y enlaza `account` con `providerId:"credential"`, `accountId:user.id`.
- `better-auth/dist/context/create-context.mjs:182-187`: el hash por defecto es hashPassword; `src/auth/better-auth.ts` no lo sustituye.
- `better-auth/dist/crypto/password.mjs:1-14` delega a `@better-auth/utils/password`; `node_modules/.pnpm/@better-auth+utils@0.5.1/node_modules/@better-auth/utils/dist/password.node.mjs:3-24` usa scrypt N=16384, r=16, p=1, dkLen=64, NFKC, sal aleatoria y formato `sal:hash`. **No usa BETTER_AUTH_SECRET.** Ese secreto protege otras funciones de auth, no el hash de contraseña.

Importar `hashPassword` de la export pública **`better-auth/crypto`**, no copiar algoritmos, parámetros o imports internos. No instanciar `createAuth` remoto ni pedir su secreto; no sembrar sesiones, 2FA ni verificaciones. Usar `createDb(proxy.env.DB)` y **Drizzle `db.batch` con dos INSERT parametrizados** contra las columnas de `packages/db/src/schema/auth.ts:12`, `:82`: UUID aleatorio para user y account, email normalizado, Administrador, admin, must_change_password=1, two_factor_enabled=0, email_verified=0 y timestamps en milisegundos; account con credential, mismo account_id/user_id y el hash. Respetar defaults y campos actuales. Ningún UPDATE/REPLACE/UPSERT. Se conservan las reglas de creación de Better Auth sin depender de su contexto de cookies/cifrado.

Para evitar modificar existentes y carreras: SELECT por email normalizado; si existe, mensaje fijo y salida 1. La restricción única de email es la última barrera. En conflicto concurrente o fallo del segundo INSERT, el batch D1 revierte la operación completa. No usar `createAuth().api.createUser` remoto para esta unidad: el adapter actual tiene `transaction:false` (`better-auth.ts:85`) y hace dos escrituras separadas. El batch usa los mismos registros con atomicidad. Evidencia instalada: `packages/server/node_modules/drizzle-orm/d1/session.js:35-51` prepara/bindea queries y llama `client.batch`. [Transacciones batch D1](https://developers.cloudflare.com/d1/worker-api/d1-database/#batch).

Resolver el entorno desde la **fuente** `apps/web/wrangler.jsonc` con `unstable_readConfig({config:source, env:target}, {hideWarnings:true, useRedirectIfAvailable:false})`, exportada por Wrangler instalado (CLI d.ts:4346). No parsear JSONC mediante regex ni usar el output del último build. Validar que exista exactamente un DB del destino y tenga ID real; denegar rellenos antes de crear proxy. Crear configuración JSON mínima temporal fuera del repo con nombre de herramienta, account_id si está disponible, fecha/flags actuales y solo ese `d1_databases` con `remote:true`; sin main, assets, R2, vars ni secretos. Llamar `getPlatformProxy<{DB:D1Database}>({configPath:temporaryConfig, persist:false, envFiles:[], remoteBindings:true})`. Las dos piezas son necesarias: `remoteBindings:true` habilita la capacidad; `remote:true` selecciona el binding. [API Wrangler](https://developers.cloudflare.com/workers/wrangler/api/), [D1 admite bindings remotos](https://developers.cloudflare.com/workers/local-development/bindings-per-env/).

El temporal solo tiene configuración pública (`mkdtemp`, directorio 0700, archivo 0600); `proxy.dispose()` y borrado en finally/ante señales. Contraseña/hash solo en memoria y parámetros del binding, nunca argv ni disco. Aislar desde el principio el remoto en un child Node propio (`seed-admin-remote.ts`, loader tsx ya instalado), stdout/stderr capturados y drenados sin reenviarlos. Credenciales por IPC, no argv ni entorno; respuesta IPC con estado cerrado (created/existing/failed), nunca Error/SQL/parámetros. Child recibe solo entorno mínimo de auth de Wrangler y flags `WRANGLER_WRITE_LOGS=false` (CLI instalado `:25392-25396`), telemetría deshabilitada y sin debug; excluir ADMIN_* y secretos BA. Sin monkey-patching de console global compartido. Probar el fallo con canarios para confirmar que nada escapa. Mensajes del padre: «Destino: staging», «Admin creado en D1 staging…», «Ya existe una cuenta…», «No se pudo crear el admin en staging. Verifica las migraciones, el destino y la autenticación de Wrangler». En reintento tras pérdida de red, consultar primero existencia; nunca reparar/promover automáticamente una cuenta existente.

Pruebas de T03: parseo de los tres destinos y default, errores de args sin eco, no interacción remota al omitir destino, selección de config y remote:true/remoteBindings correctos mediante factory falsa; comillas se preservan como parámetros; verifyPassword oficial acepta hash generado sin secreto BA; datos finales y duplicado preservan rol/password; fallo del segundo INSERT revierte ambos usando D1 local; limpieza/dispose en error y captura segura con canarios en errores/stdout/stderr. No usar credenciales reales en tests. La corrida remota la hace exclusivamente el usuario en staging con prompt.

### 5. Smoke de deploy sin credenciales (excepción U-9)

Crear `scripts/deploy-smoke.mjs` separado y `deploy:smoke` en package.json. Mantener `api-smoke.mjs` sin cambios: tener un entry pequeño evita activar su flujo mutante por un flag omitido. URL **obligatoria** en `DEPLOY_BASE_URL`; validar origen HTTP(S), sin userinfo, ruta, query o fragmento; HTTP solo loopback para dev/pruebas. Rechazar argumentos. Ningún default remoto ni redirect automático; timeout por petición, mensajes seguros por paso y exitCode 1 al fallar.

Hacer exactamente una petición por comprobación, en orden; no reintentar el POST, para que cada corrida deje como máximo una fila de U-9:

| Paso | Petición y aserción |
|------|---------------------|
| 1 | GET `/api/health`: 200, JSON con status ok y `x-request-id` no vacío; comprobar noindex también. |
| 2 | GET `/`: 200, Content-Type text/html, cuerpo HTML y directiva noindex. No buscar una nota: U-6. |
| 3 | GET `/robots.txt`: 200, Content-Type text/plain, líneas User-agent: * y Disallow: /; noindex. |
| 4 | POST `/api/auth/sign-in/email`: JSON **`{"email":"deploy-smoke@invalid"}`**, Origin igual a `DEPLOY_BASE_URL`, sin password, cookie, Authorization ni x-captcha-response. Aceptar **400** con **`{code:"MISSING_RESPONSE",message:"Missing CAPTCHA response"}`** o **429** por rate limit (U-9 ampliada); en ambos casos no Set-Cookie y noindex. |

El plugin de captcha responde antes de validar password/email; por eso no se envía contraseña ni una cuenta real. Evidencia: `better-auth/dist/plugins/captcha/index.mjs:23-42`, `error-codes.mjs:3-7`; el handler retorna la respuesta BA sin envolverla (`auth/handler.ts:114`, ADR-0017). El rate limiter corre antes del captcha (`better-auth/dist/api/index.mjs:175-182`), consume el contador y puede responder 429 (`rate-limiter/index.mjs:292-303`). U-9 ampliada permite esa actividad habitual de `rate_limit` (incluida poda de contadores expirados) y una fila `audit_log.login_failed` con el email fijo. No aceptar 401/403/500 genéricos. Registrar «rechazado por límite» cuando sea 429; solo el camino 400 prueba específicamente captcha, cubierto además por tests de auth. No reintentar para buscar un 400; auth permanece intacto.

Prueba automatizada Node con servidor HTTP falso en puerto efímero: recorder verifica cuatro métodos/paths, cuerpo sin credenciales, headers y una sola petición POST. Casos positivos 400 MISSING_RESPONSE y 429; casos de falla independientes: health mal, falta request-id, falta noindex, robots permisivo, captcha 200/403/500 o code incorrecto en 400, redirect, timeout y error de red. Canary en body/errores no aparece en salida. `pnpm test` debe ejecutar esa prueba sin servicios externos. Además, integración contra Hono local con migraciones: snapshot previo/posterior de contenido, user/account/session/two_factor/verification y conteo audit; solo se agrega el login_failed y cambia rate_limit según U-9. No depender de dormir ni servicios remotos en la suite.

Validación manual necesaria CA-6: `DEPLOY_BASE_URL=http://127.0.0.1:5310 pnpm deploy:smoke` contra `pnpm dev` con migraciones/secretos locales listos; tras deploy, misma variable con origen staging/producción. Nunca exportar ADMIN_* al job de deploy.

### 6. CI: checks reutilizables y deploys serializados

Archivos: `checks.yml` reusable con `on: workflow_call`, `ci.yml` para PR/push main, `deploy-production.yml` exclusivamente `workflow_dispatch`. Mantener nombre visible del check que use la protección de rama o pedir al usuario ajustar el check requerido si cambia; no desactivar protecciones.

`checks.yml`: checkout del SHA del evento, pnpm desde packageManager, Node desde .nvmrc, install frozen, lint, typecheck, pruebas y build **local**, audit de producción con nivel high (lo existente). Las pruebas HTTP de build deben construir su fixture antes de arrancar el harness o ejecutarse con un paso build previo, para no depender de un directorio viejo. T01 define el comando estable `test:deploy` para agrupar tests Node y preparar build local, que `pnpm test` incorpora; no recursión a `pnpm test` desde ese comando. El reusable no recibe secrets ni environment ni hace deploy. [Workflows reutilizables](https://docs.github.com/en/actions/how-tos/reuse-automations/reuse-workflows).

`ci.yml`:

- `on: pull_request` y `push.branches: [main]`.
- Job `checks` usa `./.github/workflows/checks.yml`.
- Job `deploy-staging` con `needs: checks`, `if: github.event_name == 'push' && github.ref == 'refs/heads/main'`, `environment: staging` (URL real desde variable `DEPLOY_BASE_URL`). Checkout/install del mismo SHA, validación del config, build con CLOUDFLARE_ENV=staging, migraciones `pnpm db:migrate:staging`, deploy con Wrangler del lockfile y smoke. Build antes de migrar permite detectar errores sin tocar D1; migración siempre antes de deploy.
- Eliminar concurrency global con cancelación: en PR, agrupar checks por PR/ref y permitir cancelar **solo los checks** obsoletos; para el workflow main no cancelar runs en curso. Job de deploy usa grupo fijo **`cloudflare-staging`**, `cancel-in-progress:false`, sin github.ref que permita dos ramas sobre la misma D1.

`deploy-production.yml`: solo workflow_dispatch, sin input libre que ejecute código o seleccione entorno. Job checks reutiliza la misma definición; job deploy con needs checks y environment production. Restringir a `refs/heads/main` y environment con required reviewers, impedir autoaprobación si está disponible y permitir solo main; proteger así el código que accede al secreto. Antes de tocar cuenta, preflight `PRODUCTION_READY == 'true'` y configuración sin rellenos; si no, fallo con mensaje claro. Build seleccionado production, migración prod, deploy y smoke en ese orden. Grupo fijo **`cloudflare-production`**, cancel-in-progress false. U-8 y CA-8; usuario confirma protección real, el YAML no la crea. [Environments y secretos](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments).

**CLI directo**, `pnpm --filter @fo/web exec wrangler`, en lugar de `cloudflare/wrangler-action`: evita una segunda instalación/versión y scripts ocultos alrededor de migración/deploy. La action fijada por SHA también es viable, pero no aporta valor aquí. Fijar checkout/setup-node/pnpm/upload-artifact por SHA de commit completo verificado en el repo oficial al implementar, con comentario de versión; no inventar SHA en el plan. `permissions: {contents: read}` en todos los workflows/jobs; sin `id-token`, `pull-requests:write` ni permisos de escritura GitHub adicionales. Artifact upload usa el token de runtime de Actions y no requiere elevar contents.

Secretos **por environment** staging/production: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`. Para backup usar un environment separado **`backup`**, limitado a main y sin revisión semanal, con `CLOUDFLARE_BACKUP_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID`. Aunque account ID no es contraseña, se guarda también en secrets y se referencia únicamente como tal para cumplir CA-5. Variables públicas: `DEPLOY_BASE_URL` por environment de deploy; repositorio `PRODUCTION_READY` y `BACKUP_PRODUCTION_ENABLED`, inicialmente ausentes/false. No pasar secrets al reusable de checks, ni a jobs PR, ni `secrets: inherit`. La protección de production se conserva para deploy; el backup no usa credenciales de deploy.

**Antes del merge:** PR ejecuta checks, actionlint y dry-runs locales; no despliega. `workflow_dispatch --ref rama` no permite iniciar un workflow nuevo que aún no existe en la default branch. Se descarta habilitar deploy desde PR o pull_request_target para sortearlo. La primera validación remota staging será el push a main tras merge autorizado; CA-7 acepta esa vía. Una vez el workflow exista en main puede añadirse un dispatch de staging en una tarea futura, pero no se necesita en esta feature. [Restricción de dispatch](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow).

**actionlint:** no está instalado localmente. Incluir en checks un script `scripts/check-workflows.sh` que descargue una versión concreta de actionlint desde su release oficial, valide un SHA256 literal revisado y ejecute sobre los YAML; extracción a RUNNER_TEMP/TMPDIR, sin npm/lockfile. No `curl | bash` ni latest flotante. Si se instala local por decisión del operador, `actionlint` basta. T05 fija versión/checksum reales y documenta la fuente oficial. [Instalación actionlint](https://github.com/rhysd/actionlint/blob/main/docs/install.md).

### 7. Respaldo semanal cifrado

Workflow `.github/workflows/backup-d1.yml`: `schedule` **`17 9 * * 0`** (domingo, 03:17 America/Mexico_City) y `workflow_dispatch` con input environment tipo choice staging/production, default staging. Evitar minuto 0 reduce congestión del cron; GitHub puede retrasarlo. La conversión operativa debe comprobarse con la skill local-dates al implementarlo.

Job selecciona producción para schedule y el choice para dispatch, siempre con `environment: backup` y `github.ref == 'refs/heads/main'`. Condición **a nivel de job antes de resolver environment/secretos**: ejecutar manual siempre o schedule solo si `vars.BACKUP_PRODUCTION_ENABLED == 'true'`. No llamar Wrangler para descubrir si existe producción. Añadir un job informativo sin secretos que indique «respaldo programado aún deshabilitado» cuando corresponda. Manual sobre producción exige además PRODUCTION_READY; manual staging funciona aunque producción no exista. Usuario habilita BACKUP_PRODUCTION_ENABLED solo tras T09, primer deploy y respaldo manual verificado. S-3 resuelto sin errores repetitivos.

El environment backup proporciona `CLOUDFLARE_BACKUP_API_TOKEN`; mapear al env `CLOUDFLARE_API_TOKEN` **solo en el paso de export**, con account ID de secrets. El destino D1 se selecciona por `--env`, no por el nombre del environment de GitHub. No usar token de deploy. **Mínimo: Account / D1 / Edit, cuenta concreta, sin Workers/R2/zonas.** No afirmar solo lectura: U-10 sustituye ADR-0029 porque export bloquea D1. [Permiso Write para export](https://developers.cloudflare.com/d1/observability/debug-d1/). El scope D1 clásico puede abarcar todas las DB de la cuenta; documentar esa limitación, no prometer aislamiento por DB si el dashboard no lo permite.

`concurrency` del job usa el mismo grupo `cloudflare-staging` o `cloudflare-production` que el deploy, cancel-in-progress false. Así export no coincide con migración/deploy del mismo entorno; restauración manual requiere que el operador espere y no lance workflows. Concurrency garantiza exclusión de trabajos activos, pero GitHub puede sustituir pendientes y no garantiza FIFO; revisar el SHA antes de promover un despliegue viejo. [Concurrencia](https://docs.github.com/en/actions/concepts/workflows-and-actions/concurrency).

Runner Ubuntu fijo (`ubuntu-24.04`) y age instalado con `sudo apt-get update` / `sudo apt-get install --no-install-recommends -y age`; binario del paquete firmado del sistema, sin instalador remoto. No hay dependencia npm nueva. [Instalación age](https://github.com/FiloSottile/age#installation). Ruta pública **`docs/operacion/backup-recipient.txt`**, en formato de recipients age (clave age1… o comentarios), proporcionada por el usuario. Validar formato antes de export y hacer una prueba de cifrado de contenido ficticio. No commitear una clave de ejemplo como si fuera válida; hasta recibirla, solo las ejecuciones manuales fallan preflight y schedule permanece deshabilitado.

Script `scripts/backup-d1.sh`, entorno validado staging|production recibido por env `BACKUP_ENVIRONMENT` (no interpolar directamente input Actions en shell). `set -euo pipefail`, `umask 077`, `mktemp -d` fuera del checkout; `trap` de limpieza EXIT/INT/TERM. Secuencia:

```bash
# BACKUP_ENVIRONMENT validado; plaintext_file y encrypted_file dentro de RUNNER_TEMP.
pnpm --filter @fo/web exec wrangler d1 export DB --remote --env "$BACKUP_ENVIRONMENT" --output "$plaintext_file"
age -R docs/operacion/backup-recipient.txt -o "$encrypted_file" "$plaintext_file"
rm -f -- "$plaintext_file"
```

El script no imprime SQL, cuerpos ni URL prefirmada de export; desactivar WRANGLER_WRITE_LOGS, capturar stdout/stderr de Wrangler en memoria o temporal privado eliminado y emitir solo un estado fijo. Nunca `set -x`, cat del SQL o subida de workspace/logs. Export fallido → no artifact; age fallido → limpieza y salida 1. T06 prueba con ejecutables falsos que produzcan SQL canario y fallen en cada fase. `always()` de limpieza en workflow refuerza el trap; un corte forzoso puede impedir el trap, por eso solo runner efímero y ninguna caché de temporales.

Subir **solo** ruta exacta `.sql.age`, nunca glob del directorio: artifact **`d1-<entorno>-<run_id>-<run_attempt>`**, archivo mismo prefijo `.sql.age`, `if-no-files-found:error`, `retention-days:90`. Ejecutar upload solo tras éxito de export+cifrado, borrar ciphertext local después con always. No pedir clave privada a CI. Confirmar política repo/org que permita 90 días y visibilidad adecuada de artifacts; no prometer retención permanente. [Retención GitHub](https://docs.github.com/en/organizations/managing-organization-settings/configuring-the-retention-period-for-github-actions-artifacts-and-logs-in-your-organization).

Separar el environment backup evita que el cron espere cada semana una aprobación de production; solo se entrega el token D1 específico. El usuario protege ese environment permitiendo únicamente main; el workflow no recibe código de PR ni un ref libre. Documentar que un administrador del repo con capacidad de cambiar workflows sigue siendo parte de la frontera de confianza.

### 8. Restauración y rollback

`docs/operacion/restauracion.md` documenta dos caminos; ninguno corre automáticamente en CI. Solo coordinador/usuario ejecutan contra cuenta.

**Time Travel (7 días, U-2):** suspender escrituras y esperar jobs en curso; identificar environment y DB ID, versión Worker y SHA de migraciones. Obtener timestamp con `scripts/sdd/now.sh --iso`. Capturar bookmark actual B0 y estado de prueba (conteos y existencia de un registro de ensayo, sin datos personales). Obtener objetivo B1 del pasado dentro de la ventana. Los comandos no llevan --remote: Time Travel ya es remoto.

```bash
pnpm --filter @fo/web exec wrangler d1 time-travel info DB --env staging --json
pnpm --filter @fo/web exec wrangler d1 time-travel info DB --env staging --timestamp "$restore_timestamp" --json
pnpm --filter @fo/web exec wrangler d1 time-travel restore DB --env staging --bookmark "$restore_bookmark"
# Si es necesario deshacer, con bookmark previo registrado:
pnpm --filter @fo/web exec wrangler d1 time-travel restore DB --env staging --bookmark "$previous_bookmark"
```

El operador revisa y confirma el prompt destructivo; no --yes en la guía de restauración. El comando devuelve bookmark para deshacer. Verificar datos, esquema/migrations list, health, smoke y acceso manual antes de reabrir tráfico. No reaplicar automáticamente migraciones si la restauración retrocedió esquema; decidir Worker/migraciones compatibles primero. [Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/).

**Ensayo staging:** registrar B1, crear un registro sintético con identificador de ensayo en staging mediante el usuario (sin credenciales en evidencia), verificar presencia, restaurar B1, demostrar ausencia y tablas base conservadas, ejecutar smoke. Registrar fecha/hora con zona, DB ID público, bookmarks objetivo/undo, SHA de Worker/migraciones, comandos, conteos antes/después, request-id y enlace al run. El smoke agrega su fila U-9 después de restaurar; no atribuirla al estado original. Guardar evidencia en checkpoint del coordinador, no hacer al worker dueño de ese archivo.

**Export cifrado:** usuario descarga artifact y verifica procedencia run/SHA/entorno; clave privada fuera del repo. En directorio temporal privado, con trap de limpieza:

```bash
age -d -i "$age_identity_file" -o "$restore_sql_file" "$encrypted_backup_file"
pnpm --filter @fo/web exec wrangler d1 create fuerza-obradorista-staging-restauracion --location wnam --no-update-config
pnpm --filter @fo/web exec wrangler d1 execute fuerza-obradorista-staging-restauracion --remote --env staging --file "$restore_sql_file"
```

Importar a D1 **nueva y vacía**, no a staging con tablas existentes; no borrar datos productivos para hacer sitio al import. Validar esquema, conteos/invariantes y d1_migrations restaurados antes de cambiar bindings. No imprimir SQL ni conservarlo en repo/logs; eliminar claro al terminar. Una exportación no incluye R2 ni secretos. [Import/export D1](https://developers.cloudflare.com/d1/best-practices/import-export-data/).

Para usar la restaurada: tarea acotada cambia `env.staging.d1_databases[DB].database_id` y database_name a los nuevos valores, regenera tipos si corresponde, PR, checks y build/deploy staging desde CI. Conservar la DB anterior hasta validar, para poder revertir ese cambio. No editar env.production ni el binding local. Para producción, mismo procedimiento con OK explícito y aprobación environment, sin ejecutar comandos de staging por sustitución improvisada.

**Rollback del código:** `pnpm --filter @fo/web exec wrangler versions list --env staging`, identificar versión compatible y `pnpm --filter @fo/web exec wrangler rollback "$worker_version_id" --env staging`; producción con su environment y aprobación operativa. Registrar versión anterior/nueva y smoke. Rollback no deshace migraciones ni restaura R2; coordinar el rollback con la DB restaurada y reponer versión por CI cuando corresponda.

### 9. Guía de operación y reparto de autorizaciones

Crear `docs/operacion/README.md` como índice con checklist de estado por entorno; `preparacion.md`, `despliegue.md`, `respaldos.md`, `restauracion.md`. Todos los comandos desde raíz, indicando actor y destino; sin valores secretos ni ejemplos que terminen en el historial con contraseña. Las rutas de evidencia apuntan al checkpoint del coordinador y a runs, no guardan SQL/datos reales.

| Token/actor | Permisos mínimos propuestos y uso |
|-------------|-----------------------------------|
| Deploy CI por environment | Account / Workers Scripts / Edit (API: Workers Scripts Write) y D1 / Edit para migraciones, solo cuenta elegida; bindings DB/R2 existentes, sin permisos de crear buckets, KV, DNS, zonas, rutas o Turnstile. Wrangler recibe ACCOUNT_ID explícito; no necesita descubrir cuentas. Confirmar primer deploy con ese scope, sin ampliar permisos automáticamente. [Upload Worker](https://developers.cloudflare.com/api/resources/workers/subresources/scripts/methods/update/). |
| Backup CI separado | Solo Account / D1 / Edit en cuenta elegida, U-10. No Workers ni R2. |
| Seed remoto usuario | Login interactivo Wrangler; si sustituye por token, D1 Edit y permiso de sesión de desarrollo Workers Scripts Edit para el proxy remoto, solo cuenta elegida; no leer secretos de auth. Revocar token temporal al terminar. |
| Creación recursos coordinador | Login confirmado del usuario; D1 Edit para crear D1, Workers R2 Storage Edit para crear bucket. No entregar esas credenciales a implementers. |
| Restauración usuario/coordinador | D1 Edit; Workers Scripts Edit solo si se hace rollback/deploy. Token backup no se reutiliza para operaciones manuales distintas. |
| Widget Turnstile usuario | Dashboard; si usa API, Account / Turnstile / Edit, fuera de CI. |
| GitHub | GITHUB_TOKEN con contents read; usuario configura environments/secrets con su acceso administrativo, sin token GitHub de escritura guardado en el repo. |

Documentar que Workers Scripts Edit permite modificar bindings y acceder indirectamente a datos por código: la separación de secrets por environment es control de entrega, no aislamiento fuerte de cuenta si el token abarca todos los Workers. No presentar tokens de cuenta como si estuvieran limitados a una DB/Worker individual. Si aparece una exigencia real adicional del API en el primer deploy, registrar endpoint y scope antes de cambiar el diseño.

**Comandos del usuario** (ejecuta él, entrega solo confirmación y datos públicos):

```bash
pnpm --filter @fo/web exec wrangler login
pnpm --filter @fo/web exec wrangler secret put BETTER_AUTH_SECRET --env staging
pnpm --filter @fo/web exec wrangler secret put TURNSTILE_SECRET_KEY --env staging
# Solo con producción autorizada:
pnpm --filter @fo/web exec wrangler secret put BETTER_AUTH_SECRET --env production
pnpm --filter @fo/web exec wrangler secret put TURNSTILE_SECRET_KEY --env production
age-keygen -o "$age_identity_file"
age-keygen -y "$age_identity_file" > "$age_recipient_file"
DB_SEED_TARGET=staging pnpm db:seed-admin
# Producción solo tras su OK y preparación:
DB_SEED_TARGET=production pnpm db:seed-admin
```

La identidad age se guarda fuera del repo; entrega solo recipient público para `backup-recipient.txt`. El secreto staging de Turnstile es el valor público de prueba de `.dev.vars.example:3`; producción usa el widget real creado con su hostname exacto. BETTER_AUTH_SECRET distinto y aleatorio por entorno, mínimo 32 caracteres, jamás enviado al agente. Ningún secret put requiere pasar valor por argumento o echo.

En GitHub Settings el usuario crea `staging`, `production` y `backup`, protección requerida de production y política de ramas, secretos por environment y variables públicas descritas en §6. Alternativa CLI documentada: `gh secret set CLOUDFLARE_API_TOKEN --env staging`, `gh secret set CLOUDFLARE_ACCOUNT_ID --env staging`, repetir con production; `gh secret set CLOUDFLARE_BACKUP_API_TOKEN --env backup` y `gh secret set CLOUDFLARE_ACCOUNT_ID --env backup`. Los prompts reciben valores sin enseñárselos al coordinador. `gh variable set DEPLOY_BASE_URL --env staging`/production para URLs públicas; `gh variable set PRODUCTION_READY --body true` y `gh variable set BACKUP_PRODUCTION_ENABLED --body true` solo al cerrar sus precondiciones. Crear environments y protección desde la UI; no asumir que gh secret set los protege.

Primer admin y `api:smoke` completo los corre el usuario en staging; ADMIN_PASSWORD, SMOKE_NEW_PASSWORD y SMOKE_TOTP_SECRET por entorno seguro/prompt según script, nunca argumentos ni logs. `API_BASE_URL` apunta a staging. Advertir que el smoke cambia la contraseña temporal y configura 2FA; el usuario conserva el secreto de 2FA fuera del repo. Para producción se hace el primer admin manual, sin correr el smoke mutante. Coordinador registra únicamente resultado y la confirmación del usuario.

## Decisiones

| # | Decisión | Alternativa descartada | Motivo |
|---|----------|------------------------|--------|
| D1 | Adapter 9 genera main/config; seleccionar CLOUDFLARE_ENV en build y validar output antes de deploy | Añadir main antiguo o confiar solo en --env tras build local | Código instalado y dry-run demostraron la selección aplanada. |
| D2 | Repetir bindings/vars remotos; producción se completa en segunda tarea | Omitir ID, heredar DB local o bloquear staging hasta crear producción | Evita autoprovisionamiento y cruces de datos; respeta autorización escalonada. |
| D3 | Hint wnam, verificar región efectiva | Prometer ubicación México o afirmar latencia medida de enam/wnam | La documentación ofrece preferencias aproximadas; no hay benchmark propio. |
| D4 | Seed remoto con DB remote:true en config temporal, getPlatformProxy remoteBindings:true y batch Drizzle; hash oficial | Copiar scrypt, pedir BETTER_AUTH_SECRET real o generar SQL interpolado | Reglas equivalentes, atomicidad y consultas parametrizadas; sin secretos BA. |
| D5 | Headers en hook + Hono + apps/web/_headers; robots estático | Solo hook o static/_headers; run_worker_first global | Assets saltan el hook; el adapter exige _headers en raíz; sin invocar Worker para cada asset. |
| D6 | Script deploy-smoke separado, un POST, email fijo y 400 MISSING_RESPONSE o 429 | Reutilizar flujo mutante de api-smoke o aceptar cualquier 4xx | U-9 ampliada acepta auditoría/contador; mantiene exactitud del rechazo y sin credenciales. |
| D7 | Checks reusable; CLI Wrangler del lockfile | Wrangler action con otra versión o duplicar comprobaciones | Consistencia y menor superficie; no se necesita nueva action de deploy. |
| D8 | Sin cancelación de deploy activo; mismo grupo por entorno para export/deploy | concurrency global cancel-in-progress:true | No cortar migraciones/import/export/deploy a medias. |
| D9 | Token backup propio D1 Edit y environment backup restringido a main | D1 Read o secreto de deploy compartido | U-10 y confirmación del coordinador; cron sin revisión semanal de production. |
| D10 | age del sistema, recipient público, artifact exacto 90 días, schedule opt-in | SQL como artifact, clave privada CI o cron que pruebe recursos inexistentes | U-3/S-3 y mínimo material sensible temporal. |
| D11 | Primer deploy staging tras merge autorizado; producción manual en main | Deploy desde PR/pull_request_target o dispatch nuevo antes de existir en main | No exponer secretos a PR; limitación documentada de GitHub dispatch. |
| D12 | Sin cambios de CSP/frontend en esta feature | Añadir UI de login o relajar CSP para hacer funcionar Turnstile | Alcance explícito; ADR-0026 deja CSP de páginas para frontend. |

## Archivos

| Archivo | Cambio / propietario único |
|---------|-----------------------------|
| `package.json` | T01: scripts migrate, deploy:smoke y tests nuevos. Único propietario del archivo y de cualquier lockfile. |
| `pnpm-lock.yaml` | No se prevé cambio; solo T01 si el coordinador autoriza necesidad comprobada. |
| `apps/web/wrangler.jsonc`, `apps/web/src/worker-configuration.d.ts` | T01 staging/config común; T09 producción después, nunca simultáneos. |
| `.gitignore` | T01: ignorar .dev.vars y sus variantes preservando .dev.vars.example, temporales no deben estar en repo. |
| `scripts/verify-deploy-config.mjs`, `scripts/verify-deploy-config.test.mjs` | T01: validar output seleccionado y detectar rellenos/cross-env, sin cuenta ni secretos. |
| `apps/web/src/hooks.server.ts`, `apps/web/_headers`, `apps/web/static/robots.txt` | T02 noindex/robots. |
| `packages/server/src/http/security-headers.ts`, `packages/server/test/core/http.test.ts` | T02 protección Hono en éxitos/errores/medios/auth. |
| `scripts/deploy-http.test.mjs` | T02 pruebas HTTP del bundle/headers/static mediante Wrangler local. |
| `packages/server/scripts/seed-admin.ts`, `seed-admin-input.ts`, `seed-admin-remote.ts`, `seed-admin.test.ts` (mismo directorio) | T03 entrada local/remota, IPC y tests Node con tsx. Helpers de batch pueden quedar aquí, sin módulo de aplicación nuevo ni import entre repositorios. |
| `scripts/deploy-smoke.mjs`, `scripts/deploy-smoke.test.mjs` | T04 script y prueba HTTP falsa. |
| `packages/server/test/deploy/smoke.test.ts` | T04 integración Hono local de los efectos exactos U-9, sin cambiar tests/auth o auth fuente. |
| `.github/workflows/ci.yml`, `checks.yml`, `deploy-production.yml`, `scripts/check-workflows.sh` | T05 checks/deploys y actionlint fijado. |
| `.github/workflows/backup-d1.yml`, `scripts/backup-d1.sh`, `scripts/backup-d1.test.mjs` | T06 schedule/manual/export/cifrado y tests con CLI falsos. |
| `docs/operacion/backup-recipient.txt` | T08 solo clave pública real entregada por usuario. |
| `docs/operacion/{README,preparacion,despliegue,respaldos,restauracion}.md` | T07 guías completas y listas por actor/entorno, sin secretos. |
| `docs/adr/*.md`, índice ADR, `MEMORY.md`, `specs/002-despliegue-cloudflare/{tasks,checkpoint}.md` | Solo coordinador; nuevos ADR de U-2/U-8/U-10/respaldo y evidencia de acciones remotas. No son archivos de implementers ni de este planner. |

**Contrato de pruebas raíz propuesto para T01:** conservar `pnpm -r --if-present test` y añadir después `pnpm test:deploy`; `test:deploy` hace build local, `node --test scripts/*.test.mjs` y `node --import tsx --test packages/server/scripts/seed-admin.test.ts`. Dejar listos todos esos archivos antes de validación integrada; T01 puede verificar sus tests propios con filtro mientras no se integran T02/T03/T04/T06. Los tests del harness no vuelven a hacer build en paralelo. No se añade framework/npm package ni scripts a packages ajenos. Tests de config aceptan producción aún pendiente para staging y exigen config final al validar production; no declarar CA-1 completa hasta T09.

## Pruebas por criterio

Comandos con cuenta/secretos los ejecuta el coordinador o el usuario, **no** un worker. Los nombres nuevos son interfaces propuestas que sus tareas deben entregar.

| CA | Prueba / evidencia exigida | Comando o acción verificable |
|----|----------------------------|------------------------------|
| CA-1 | Nombres U-1, bindings separados, cuatro vars, site key prueba staging, workers_dev/preview y output seleccionado; cero rellenos remotos tras T09 | `CLOUDFLARE_ENV=staging pnpm build`; dry-run staging fuera del repo; repetir build/dry-run production; `node scripts/verify-deploy-config.mjs` con destino por env; `git grep -nE '00000000-0000-0000-0000-00000000000[23]|example\.invalid|REEMPLAZAR' -- apps/web/wrangler.jsonc` debe salir 1 sin coincidencias. El ID local terminado en 1 se conserva. |
| CA-2 | Registrar hint y región de ambas D1, migrar ambas, repetir migración idempotente sin pendientes | Coordinador: `wrangler d1 info DB --env staging`, `pnpm db:migrate:staging`, `wrangler d1 migrations list DB --remote --env staging`; análogos production. Todos con `pnpm --filter @fo/web exec` delante de wrangler. |
| CA-3 | Default local, targets válidos, rechazo args/salida segura, hash compatible, batch atómico, existente intacto | `node --import tsx --test packages/server/scripts/seed-admin.test.ts`; `pnpm --filter @fo/server test -- test/deploy/smoke.test.ts` para integración de auth si procede; usuario `DB_SEED_TARGET=staging pnpm db:seed-admin`, resultado «Admin creado», luego duplicado no cambia la cuenta. |
| CA-4 | HTML/robots/static/Hono/media, error/HEAD/304 con noindex; robots MIME y contenido | `pnpm test:deploy` y `pnpm --filter @fo/server test -- test/core/http.test.ts`; `DEPLOY_BASE_URL=<origen> pnpm deploy:smoke`. Usar valores reales públicos solo en la ejecución operativa. |
| CA-5 | Diff sin secretos/canarios; .dev.vars y variantes ignoradas; CLI hijos no filtran errores; secretos solo secrets.* | `git diff --check`; revisión de `git diff <base> --` archivos del alcance; `git check-ignore apps/web/.dev.vars apps/web/.dev.vars.staging`; revisar que archivos de ejemplo sigan versionables. Escáner de patrones sobre diff sin imprimir coincidencias/valores, más tests de canarios. Solo nombres de secretos y claves públicas de prueba/age son admisibles. |
| CA-6 | Cuatro requests, URL segura, rechazo 400 específico o 429, un intento, fallos con exit !=0, solo efectos U-9 | `node --test scripts/deploy-smoke.test.mjs`; integración `pnpm --filter @fo/server test -- test/deploy/smoke.test.ts`; manual contra `pnpm dev`, staging y production con DEPLOY_BASE_URL. Fixture sin noindex debe fallar. |
| CA-7 | Trigger main, needs checks, PR sin deploy, migrar→deploy→smoke, no cancelación ni solapamiento | `bash scripts/check-workflows.sh`; revisión YAML y prueba de condiciones para PR/push main; run CI verde tras merge autorizado con SHA, orden de pasos y enlace registrados. No se simula como si fuera deploy real. |
| CA-8 | Solo dispatch, main y environment production protegido, checks reutilizados, migración/env correctos | actionlint + revisión YAML; usuario confirma required reviewers/política de ramas; tras OK, run manual aprobado y smoke verde. |
| CA-9 | schedule/manual, opt-in, token propio, cifrado/artifact 90 días, limpieza incluso error | `node --test scripts/backup-d1.test.mjs`; actionlint; probar matriz schedule disabled/enabled/manual staging/manual production no-ready sin cuenta con CLI falsos; run manual staging crea solo .age y usuario confirma descifrado. |
| CA-10 | Guía de ambos caminos y ensayo Time Travel real staging con B0/B1/undo y comprobación | Revisión `docs/operacion/restauracion.md`; coordinador ejecuta comandos §8 y guarda evidencia en su checkpoint. Descifrado/import a D1 nueva opcional como ensayo adicional, obligatorio como procedimiento documentado. |
| CA-11 | Guía cubre preparación/secretos/tokens/permisos/deploy/rollback/admin/smoke/backup/restore/límites/pendientes | Checklist editorial contra spec y matriz de actores §9; revisión de comandos con help de Wrangler fijado y docs oficiales; ningún valor privado. |
| CA-12 | Staging CI real + smoke completo manual con admin, sin usar su clave en CI | Enlace a run CI y confirmación del usuario: `API_BASE_URL=<staging> pnpm api:smoke` con ADMIN_* y SMOKE_* por mecanismo privado; «API smoke OK». Si 1102, hallazgo y decisión del usuario, no falso PASS. |
| CA-13 | Creación autorizada, config final, dispatch/aprobación producción y smoke real | Checkpoint coordinador registra OK, datos públicos de recursos, enlace del run aprobado y resultado del smoke; no validable por dry-run solamente. |
| CA-14 | Suite completa y desarrollo local preservados | `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm audit --prod --audit-level high`; usuario/coordinador verifica `pnpm dev`, `pnpm db:migrate:local`, `pnpm db:seed-admin` sin target contra datos locales preparados. |

## Riesgos

- **Workers gratuito:** scrypt, SSR y middleware pueden superar 10 ms CPU y provocar 1102; también existe límite de memoria. No rebajar hash, auth ni pruebas para ocultarlo. Registrar URL/ruta/request-id/run y métricas sin credenciales, consultar al usuario antes de Paid. Un smoke sin password no garantiza que un login real funcione; por eso CA-12 conserva el smoke completo manual. [Límites Workers](https://developers.cloudflare.com/workers/platform/limits/).
- **Recuperación:** Time Travel solo cubre 7 días y backup semanal puede perder hasta una semana de cambios; artifacts expiran a 90 días y dependen de retención/disponibilidad de GitHub y de la clave privada del usuario. R2 no se respalda en esta feature (U-7); no afirmar recuperación integral del sitio. Probar descifrado, no solo subida.
- **Export bloquea D1:** programar madrugada y serializar con deploy. En errores, fallar con mensaje fijo, limpiar claro y revisar antes de repetir; no hacer reintentos ilimitados. Import y restore también interrumpen tráfico y requieren ventana operativa.
- **Configuración aplanada:** `--env` no corrige un build del otro entorno; CI reconstruye y verifica identidad de output. Cada cambio de config requiere reconstruir. PR checks locales nunca reciben secretos remotos.
- **Producción pendiente:** no hay ID/site key/subdominio reales al planear. Son entradas de T09 y acciones autorizadas; no rellenarlos con UUID inventado ni activar autoprovisionamiento. CA-1/2/13 quedan pendientes hasta esa etapa, sin impedir staging.
- **Fecha de compatibilidad:** conservar el valor fijado en MEMORY; la sugerencia genérica de actualizar fecha de una skill no prevalece sobre la decisión del repo. La pool de tests limita workerd. Actualizarla sería otra tarea decidida por el coordinador.
- **Bindings remotos/seed:** lectura de config usa API `unstable_readConfig` de Wrangler fijado; cualquier actualización exige revalidar tipos y tests. Proxy remoto puede fallar por permisos/login/cuenta; siempre error seguro y dispose. Dos INSERT en un único batch evitan usuarios huérfanos. El default local nunca puede activar remoto por accidente.
- **Origin/URL:** workers.dev exacto en BETTER_AUTH_URL/trusted origins y cookies Secure; subdominio erróneo rompe auth/CSRF. No usar comodín de trusted origins. Site key/secreto Turnstile de prueba nunca en producción. No se necesita ampliar CORS.
- **CSP/Turnstile real:** hoy no hay UI de login ni CSP de páginas; ADR-0026 la asigna a frontend. Documentar prueba futura de challenges.cloudflare.com en script-src/frame-src y no relajar políticas por esta feature. La comprobación sin token prueba rechazo, no siteverify real del widget. Verificar el secreto/widget real manualmente cuando exista su UI.
- **Noindex:** es una directiva de rastreo, no control de acceso. Cubre respuestas de aplicación/assets; no puede modificar páginas de error generadas por Cloudflare fuera del Worker. No quitarla hasta checklist de dominio (incluye `_headers`, hook y Hono; el adapter también agrega noindex en _app).
- **Observabilidad:** conservar logs JSON/request-id y observability activada. Revisar 5xx/1102 y métricas en dashboard; los assets directos no pasan por el logger Hono. Documentar alertas básicas según disponibilidad del plan, sin añadir Sentry ni log de cuerpos. Dumps de D1 contienen hashes/2FA/datos personales: solo ciphertext sale del runner.
- **GitHub:** comprobar que el plan del repo permite required reviewers y retención solicitada; no sustituir una protección ausente con un if como si fuera equivalente. Dispatch nuevo necesita existir primero en main. Concurrency no asegura orden FIFO de commits; comprobar SHA antes de restaurar/promover.
- **Scope de tokens:** D1 Edit puede actuar sobre toda la cuenta y token Workers puede acceder a bindings; separar tokens y environments reduce exposición pero no la elimina. No heredar secretos a PR ni usar token de backup para deploy.

## Desglose propuesto

Cada tarea Codex está acotada a ≤1 día (estimación de trabajo efectivo, sin contar esperas externas). El coordinador convierte esta propuesta en tasks.md y encarga **solo archivos explícitos**. Código/config/workflows/docs son de Codex; cuenta, secretos y validación remota quedan fuera de sus tareas.

| ID | Tarea | Depende de | Archivos previstos | Criterios | Independiente |
|----|-------|-----------|--------------------|-----------|---------------|
| T01 | 0.75 día. Scripts raíz, contrato de tests, config común y staging real, guard de output, ignore y tipos | Plan aprobado; ADR del coordinador; entrada E1 con ID D1 staging/subdominio | package.json; lockfile solo si autorizado (no previsto); .gitignore; apps/web/wrangler.jsonc; apps/web/src/worker-configuration.d.ts; scripts/verify-deploy-config{,.test}.mjs | CA-1 staging, CA-2 scripts, CA-5, CA-14 | Empezar solo; propietario exclusivo package/lock. T09 será posterior sobre config/tipos. |
| T02 | 0.75 día. Noindex en hook/Hono/assets y robots con pruebas de errores/estáticos | T01 (runner de tests; sin IDs adicionales) | hooks.server.ts; security-headers.ts; test/core/http.test.ts; apps/web/_headers; static/robots.txt; scripts/deploy-http.test.mjs | CA-4, CA-14 | Independiente T03/T04; no toca package, config ni auth. |
| T03 | 1 día. Seed con target explícito, proxy remoto, hash oficial, batch y aislamiento IPC | T01 contrato de tests; no necesita IDs reales para escribir/probar, usuario valida remoto después | packages/server/scripts/seed-admin.ts, seed-admin-input.ts, seed-admin-remote.ts, seed-admin.test.ts | CA-3, CA-5, CA-14 | Independiente T02/T04; sin cambiar package, DB schema/migraciones o auth. |
| T04 | 0.5 día. Smoke deploy separado y pruebas falsas + efectos U-9 Hono | T01; U-9 ampliada confirmada; sin IDs reales | scripts/deploy-smoke.mjs; scripts/deploy-smoke.test.mjs; packages/server/test/deploy/smoke.test.ts | CA-6, CA-12/13 interfaz, CA-14 | Independiente T02/T03; su prueba Hono no exige cabeceras hasta integrar T02 o usa app fixture controlada. |
| T05 | 0.75 día. Checks reusable, CI staging, dispatch prod, actionlint | T01, T02, T03, T04 integradas; sin IDs nuevos | .github/workflows/ci.yml, checks.yml, deploy-production.yml; scripts/check-workflows.sh | CA-7, CA-8, CA-5, CA-14 | Independiente T06/T07, archivos disjuntos. No hace deploy real. |
| T06 | 0.75 día. Workflow/script backup, cifrado, opt-in y tests de errores/limpieza | T01; U-10 confirmada; sin IDs nuevos ni recipient real para probar con fixtures | .github/workflows/backup-d1.yml; scripts/backup-d1.sh; scripts/backup-d1.test.mjs | CA-9, CA-5 | Independiente T05/T07. CI manual espera T08 (recipient). |
| T07 | 0.75 día. Guías de operación, permisos, comandos por actor y recuperación | Interfaces T01/T03/T04 y diseño T05/T06 acordados; no necesita IDs reales | docs/operacion/README.md, preparacion.md, despliegue.md, respaldos.md, restauracion.md | CA-10 procedimiento, CA-11, CA-12/13 guía | Independiente T05/T06; no toca recipient ni ADR. |
| T08 | 0.1 día. Incorporar recipient público real, validar formato y prueba de cifrado ficticio | T06; entrada E2 pública del usuario | docs/operacion/backup-recipient.txt | CA-9 preparación | Independiente T09; no modifica guías/scripts/lockfile. |
| T09 | 0.25 día. Completar producción real y regenerar tipos, comprobar cero rellenos | T01 integrada; entrada E3: OK creación producción, ID D1, subdominio y site key real | apps/web/wrangler.jsonc; apps/web/src/worker-configuration.d.ts | CA-1 final, CA-2/13 config | Secuencial a T01; independiente T08, sin package/lockfile. |

**Orden y paralelismo:** empezar T01 con un implementer. Tras integrarla, máximo tres workers en T02/T03/T04, sin archivos comunes. Luego máximo tres en T05/T06/T07; T08/T09 entran cuando lleguen las entradas públicas, con tope global de tres y revisión/integración en serie. Si el coordinador prefiere una sola tarea activa, las dependencias siguen válidas. Cada worker escribe solo su propio checkpoint adicional y no toca tasks/checkpoint del coordinador. Ninguna tarea instala dependencias por su cuenta.

**Entradas y acciones externas (sin worker ni código oculto):**

| Etapa / responsable | Acción y precondición | Evidencia / desbloquea |
|--------------------|----------------------|------------------------|
| E0 coordinador | Registrar ADR de flujo, Free temporal y respaldo U-3/U-10; reconciliar referencias de ADR anteriores con las decisiones explícitas. Aprobar plan y comprometer tasks. | Base de implementación revisada; no se pide al worker editar ADR. |
| E1 usuario → coordinador | Usuario confirma wrangler login/cuenta y subdominio workers.dev; coordinador crea únicamente D1/R2 staging con comandos §2 y recopila IDs. | Entrada pública al encargo T01; no secretos. |
| E2 usuario | Genera age fuera del repo y entrega recipient público. | T08; clave privada nunca pasa por agente/CI. |
| E4 usuario | Configura environments staging/production/backup, secretos, protección y URL pública; provisiona secretos Worker staging. El primer admin se crea en E6, después de la migración. | Preparación verificable para el primer deploy/backup. El orden concreto será migración CI → seed usuario → api:smoke. |
| E5 coordinador/usuario | Tras T01…T08, checks integrados y revisión, usuario autoriza push/PR/merge según flujo. Staging se despliega por push main; coordinador registra run/smoke. | CA-7/12 parcial; no push/deploy desde implementers. |
| E6 usuario/coordinador | Usuario crea admin staging con prompt tras migrar; corre api:smoke completo. Usuario dispara backup staging, descifra .age y confirma. Coordinador ensaya Time Travel en staging en ventana tranquila. | CA-3/9/10/12; evidencia en checkpoint coordinador. |
| E3 usuario → coordinador | Solo con OK explícito: crear recursos producción, usuario entrega site key real y configura secretos Worker/GitHub; el coordinador entrega IDs públicos a T09. | T09; no bloquea E5/E6 staging. |
| E7 usuario/coordinador | Tras T09 y checks finales, habilitar PRODUCTION_READY; usuario despacha producción desde main y aprueba environment; smoke real y primer admin manual. Backup production manual, verificación usuario; habilitar BACKUP_PRODUCTION_ENABLED al final. | CA-1/2 finales, CA-8/13 y schedule operativo. Si no hay OK, registrar pendiente y no declarar feature completa. |

Estas acciones no son permisos pedidos por el planner: son las responsabilidades ya fijadas por la spec. El coordinador facilita comandos concretos y espera únicamente las confirmaciones necesarias del actor autorizado. No tocar cuenta ni GitHub desde tareas Codex.

## Preguntas

- **Ninguna bloqueante al cierre del plan.** Los hallazgos iniciales de escrituras de smoke y token readonly quedaron resueltos en U-9/U-10. El hallazgo adicional de `rate_limit` quedó resuelto por la ampliación U-9 y la instrucción del coordinador: un intento, 400 MISSING_RESPONSE o 429, sin cambiar auth. El coordinador aprobó environment backup separado limitado a main.
- IDs/subdominio/site key/recipient públicos son entradas externas E1/E2/E3, no decisiones a inventar. La disponibilidad de required reviewers y retención se confirma por el usuario al preparar GitHub; si su plan no las permite, CA-8/9 no se marcan cumplidos y el coordinador registra el bloqueo operativo.
