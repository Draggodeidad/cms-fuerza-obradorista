# 002 — Despliegue en Cloudflare · Spec

- Fecha: 2026-11-29 01:20 CST (America/Mexico_City)
- Estado: aprobada
- Rama: `feat/002-despliegue-cloudflare`

## Problema

La API del MVP (feature 001) solo corre en local. `PROYECTO.md` §2.3 pide que el
sitio y el panel estén **desplegados en Cloudflare Workers** (`*.workers.dev`
mientras no haya dominio) y que **el despliegue salga desde CI**. Hoy
`apps/web/wrangler.jsonc` tiene entornos de relleno (`database_id` falsos y URLs
`example.invalid`). No hay job de deploy, scripts de migración remota, respaldo
programado, smoke posterior al deploy ni `noindex`. Referencias: §2.3, §16.4,
§18.1, §18.2, §18.3, ADR-0005, ADR-0006 y ADR-0029.

## Usuarios

- **Operador** (el usuario): crea la cuenta, los tokens y los secretos, aprueba los
  deploys a producción y restaura si algo sale mal.
- **Equipo del partido** (indirecto): usa el panel desplegado.
- **Público** (indirecto): visita el sitio, que no se indexa mientras no haya dominio.

## Decisiones del usuario para esta spec (2026-11-29)

| # | Decisión |
|---|----------|
| U-1 | Nombres. Workers: `fuerza-obradorista-staging` y `fuerza-obradorista`. D1: `fuerza-obradorista-staging` y `fuerza-obradorista`. R2: `fuerza-obradorista-media-staging` y `fuerza-obradorista-media`. Producción queda en `fuerza-obradorista.<cuenta>.workers.dev`. |
| U-2 | Plan **gratuito** de Workers por ahora en toda la cuenta. Time Travel cubre **7 días**. Riesgo aceptado: errores 1102 (más de 10 ms de CPU) en el login por scrypt. Se documenta, y el paso a Workers Paid (D-A8) queda pendiente de una decisión explícita. |
| U-3 | Respaldo D1: `wrangler d1 export`, cifrado con **`age`** a una clave pública guardada en el repo y subido como **artifact de GitHub Actions** con la retención máxima (90 días). La clave privada la guarda el usuario fuera del repo. |
| U-4 | Smoke posterior al deploy **de solo lectura y sin credenciales** en CI. El `pnpm api:smoke` completo se corre **a mano, solo contra staging**. |
| U-5 | Staging usa las **claves de prueba públicas de Turnstile** (siempre pasan), así que el `api:smoke` completo funciona ahí. Solo producción usa el widget real, y el usuario entrega su site key. |
| U-6 | La comprobación de "una nota pública" se **pospone a la feature de frontend**, porque hoy no existe `/notas/<slug>`. |
| U-7 | La copia de R2 con `rclone` (ADR-0029) queda **fuera** de esta feature, pendiente antes del lanzamiento. |
| U-8 | Flujo: push a `main` → staging. Producción solo con `workflow_dispatch` y un environment protegido de GitHub. Esto reemplaza el tramo "main → producción" de ADR-0006. |
| U-9 | (2026-11-29 01:40, hallazgo del planner) Todo login fallido escribe `login_failed` en `audit_log` (`auth/handler.ts:93`). Se acepta que el smoke deje **una fila `login_failed` por corrida**, con un correo fijo y reconocible (p. ej. `deploy-smoke@invalid`). No se cambia la auditoría de auth. El mismo intento también actualiza el contador de límite de intentos de Better Auth en D1 (`rate_limit`, que corre antes del captcha): es el registro normal de cualquier intento y entra en U-9 (interpretación del coordinador, 01:55). El smoke debe tolerar un 429 como "rechazado" o evitar repetir el intento. |
| U-10 | (2026-11-29 01:40, hallazgo del planner) `wrangler d1 export` exige **D1 Write**, porque bloquea la BD mientras exporta (Cloudflare, *Debug D1*). El respaldo usa su **propio secreto** `CLOUDFLARE_BACKUP_API_TOKEN`, solo con D1 Edit en la cuenta y sin Workers ni R2. Reemplaza el "token de solo lectura" de ADR-0029, y se registra en un ADR nuevo. |

## Alcance

**Dentro:**

- `apps/web/wrangler.jsonc`, con los entornos `staging` y `production`:
  - nombres según U-1;
  - D1 creada con *location hint* de Norteamérica (`wnam` o `enam`) y su `database_id` real;
  - R2 propio;
  - vars por entorno: `PUBLIC_SITE_URL`, `BETTER_AUTH_URL`, `TURNSTILE_SITE_KEY` y `MEDIA_BASE_URL` con la URL `workers.dev` real.
  
  El entorno local sigue igual.
- Scripts raíz `db:migrate:staging` y `db:migrate:prod` (`wrangler d1 migrations apply DB --remote --env …`).
- `db:seed-admin` con un destino explícito (local, staging o producción). Contra una D1 remota crea el primer admin con las mismas reglas que hoy: credenciales por variable de entorno o prompt oculto, nunca por argumento, y sin tocar una cuenta que ya existe. Sin destino explícito se conserva el comportamiento local actual.
- `noindex`: cabecera `X-Robots-Tag: noindex` en todas las respuestas y `GET /robots.txt` con `User-agent: *` / `Disallow: /`. Hoy no existen y se agregan; se quitan solo con la checklist §18.3.
- Smoke de solo lectura posterior al deploy (script nuevo, p. ej. `pnpm deploy:smoke`, con la URL por variable de entorno). Comprueba:
  - `GET /api/health` → 200 `{status:"ok"}`, con `x-request-id`;
  - `GET /` → 200 HTML con `X-Robots-Tag: noindex`;
  - `GET /robots.txt` → `Disallow: /`;
  - que un login sin token de Turnstile se rechaza.
  
  No usa credenciales ni escribe datos, salvo la fila `login_failed` de U-9, y termina con código distinto de 0 si algo falla.
- CI en `.github/workflows/`:
  - **staging:** con cada push a `main`, después de que pasen lint, typecheck, test, build y audit, aplica las migraciones de staging, despliega y corre el smoke;
  - **producción:** solo `workflow_dispatch` con el environment `production` protegido de GitHub; repite las comprobaciones y hace migraciones, deploy y smoke;
  - los PR siguen sin desplegar.
- Workflow de respaldo semanal (`schedule`) y manual (`workflow_dispatch`, con el entorno como entrada): `wrangler d1 export --remote`, cifrado con `age` y subido como artifact (U-3). El texto plano nunca llega a un artifact ni a los logs.
- Documentación de operación en `docs/` para cada entorno:
  - preparación (recursos, tokens y permisos, secretos solo por nombre, environments de GitHub, clave `age`);
  - deploy, rollback (`wrangler rollback`), migraciones, primer admin y smoke;
  - respaldo y restauración, tanto con Time Travel como desde una exportación;
  - límites del plan gratuito y pendientes.
- **Ensayo de restauración** con Time Travel en staging, una vez, con evidencia registrada.
- Primer deploy real de staging. El de producción, solo con el OK explícito del usuario (ver Autorizaciones).
- ADR nuevos (los escribe el coordinador):
  - flujo de deploy (U-8), que reemplaza en parte a ADR-0006;
  - almacenamiento de respaldos (U-3), que cierra el pendiente de ADR-0029.

**Fuera:**

- Deploys de preview en PR y E2E contra el preview (ADR-0006): no hay E2E todavía.
- Dominio propio y el resto de la checklist §18.3 (caché, Rate Limiting, WAF, correo).
- Copia de R2 con `rclone` (U-7).
- Comprobar una nota pública en el smoke (U-6).
- Pasar a Workers Paid (U-2).
- Renovate o Dependabot.
- Cualquier cambio funcional de la API o del frontend, salvo `noindex` y `robots.txt`.

## Autorizaciones y reparto de trabajo

- **Lo hace el usuario:**
  - `wrangler login`, la cuenta y los tokens de API;
  - `wrangler secret put` por entorno: `BETTER_AUTH_SECRET` y `TURNSTILE_SECRET_KEY` (en staging, el valor de prueba público de Turnstile);
  - los secretos y variables de GitHub: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` y el token de respaldo, si el plan lo separa;
  - los environments de GitHub y su protección;
  - el par de claves `age` (entrega solo la pública);
  - el widget real de Turnstile (entrega solo la site key);
  - el primer admin remoto, porque conoce la contraseña.
  
  El coordinador le da los comandos exactos y espera su confirmación. Nunca pide ni escribe valores secretos.
- **Lo hace el coordinador:** crea con wrangler los recursos de staging (D1 y R2), una vez que el usuario confirme el login. Antes de crear cualquier recurso de producción, pregunta.
- Commits atómicos en `feat/002-despliegue-cloudflare`. Al terminar: push y PR a `main`. El merge, solo cuando el usuario lo pida.
- **Primer deploy a producción, solo con el OK explícito del usuario.**

## Criterios de aceptación

- **CA-1** — `wrangler.jsonc`:
  - define `staging` y `production` con los nombres de U-1, bindings `DB` y `MEDIA` y las cuatro vars;
  - no conserva ningún relleno (`00000000-…-000000000002/3`, `example.invalid`, `REEMPLAZAR`) en staging ni en producción;
  - en staging, `TURNSTILE_SITE_KEY` es la clave de prueba pública.
  
  Verificación: `pnpm --filter @fo/web exec wrangler deploy --dry-run --env staging` (y `--env production`) termina en 0, y `git grep` de los rellenos en `wrangler.jsonc` sale vacío.
- **CA-2** — Las D1 remotas se crearon con *location hint* de Norteamérica. `db:migrate:staging` aplica todas las migraciones de `packages/db/migrations` a la D1 de staging, y `db:migrate:prod` hace lo mismo en producción. Verificación: `wrangler d1 info` muestra la región, y `wrangler d1 migrations list DB --remote --env staging` no deja migraciones pendientes.
- **CA-3** — `db:seed-admin` exige un destino explícito para tocar una D1 remota:
  - sin destino, se comporta como hoy (local);
  - con un destino remoto, crea un admin con `mustChangePassword`, rechaza credenciales por argumento y no modifica una cuenta que ya existe;
  - los mensajes no exponen SQL, parámetros ni credenciales.
  
  Verificación: pruebas del parseo de destino y de los mensajes, y una corrida del usuario contra staging que termina en "Admin creado".
- **CA-4** — Toda respuesta del Worker (HTML, `/api/*` y `/media/*`) lleva `X-Robots-Tag: noindex`, y `GET /robots.txt` responde 200 `text/plain` con `User-agent: *` y `Disallow: /`. Verificación: prueba automatizada en `pnpm test` y el smoke de CA-6 contra cada entorno desplegado.
- **CA-5** — Ni el código, ni los workflows, ni los docs, ni los checkpoints contienen secretos. `.dev.vars` sigue ignorado, y los workflows leen los tokens solo de `secrets.*`. Verificación: `git grep` de patrones de token o secreto en el diff de la feature sale vacío, y la revisión lo confirma.
- **CA-6** — El smoke de solo lectura (`pnpm deploy:smoke`, con la URL por variable de entorno) hace las cuatro comprobaciones del alcance. No envía credenciales y su única escritura es la fila `login_failed` de U-9, con el correo fijo. Sale con 0 o distinto de 0. Verificación: pasa contra `pnpm dev` local y contra staging desplegado; falla si se apunta a un origen sin `noindex`, comprobado con una prueba o un caso documentado.
- **CA-7** — Workflow de staging:
  - se dispara con `push` a `main`;
  - el job de deploy depende (`needs`) de las comprobaciones (lint, typecheck, test, build y audit);
  - aplica las migraciones de staging antes del deploy y corre el smoke después;
  - no corre en PR;
  - dos deploys de staging no se pisan (`concurrency` sin cancelar uno a medias).
  
  Verificación: lectura del YAML, `actionlint` si está disponible y una corrida real en verde tras el merge, o con `workflow_dispatch` en la rama si el plan lo permite.
- **CA-8** — Workflow de producción:
  - solo `workflow_dispatch`;
  - `environment: production`, protegido con revisión requerida en GitHub;
  - repite las comprobaciones, migra producción, despliega y corre el smoke;
  - no tiene ningún disparador `push` ni `pull_request`.
  
  Verificación: lectura del YAML y la configuración del environment confirmada por el usuario.
- **CA-9** — Workflow de respaldo:
  - `schedule` semanal más `workflow_dispatch`, con el entorno como entrada;
  - exporta la D1 remota, la cifra con `age` a la clave pública del repo y sube solo el `.age` como artifact con 90 días de retención;
  - el SQL en claro no se sube, no se imprime y se borra al terminar.
  
  Verificación: una corrida manual contra staging deja un artifact `.age`, y el usuario confirma que lo descifra con su clave privada.
- **CA-10** — La restauración está documentada y ensayada:
  - con Time Travel (`wrangler d1 time-travel info` / `restore`, 7 días en el plan gratuito);
  - desde una exportación cifrada;
  - el ensayo con Time Travel en staging queda registrado con evidencia (fecha, *bookmark* y comprobación posterior). Si se hace también con la exportación, se registra igual.
  
  Verificación: el documento y la evidencia en el checkpoint del coordinador.
- **CA-11** — `docs/` tiene una guía de operación por entorno con todo lo que pide el alcance. Lista los permisos mínimos de cada token, los secretos (solo nombres), los límites del plan gratuito (1102 y 7 días) y los pendientes (U-6, U-7, Workers Paid, §18.3). Verificación: revisión del documento contra esta lista.
- **CA-12** — Staging desplegado desde CI en `https://fuerza-obradorista-staging.<cuenta>.workers.dev`:
  - el smoke de CA-6 pasa en el job;
  - el `pnpm api:smoke` completo, corrido a mano por el usuario con su admin de staging, termina en "API smoke OK".
  
  Verificación: el log del job y la confirmación del usuario. Si falla por 1102 en el plan gratuito, se registra como hallazgo y se consulta al usuario (U-2).
- **CA-13** — Producción: sus recursos se crean solo con el OK del usuario, y el primer deploy sale de `workflow_dispatch` con su aprobación en el environment. El smoke de CA-6 pasa contra `https://fuerza-obradorista.<cuenta>.workers.dev`. Verificación: el log del job.
- **CA-14** — Las pruebas existentes siguen en verde (`pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`) y el desarrollo local no cambia (`pnpm dev`, `db:migrate:local`, `db:seed-admin` sin destino).

## Restricciones de la constitución que aplican

- I.5: todo en Cloudflare, sin KV y con costo casi cero (plan gratuito por ahora, U-2).
- II.1: un solo Worker por entorno, con SvelteKit y Hono en `/api/*`.
- II.4: el entorno se lee por petición; sin estado global para `noindex` ni `robots.txt`.
- II.6: no se edita ninguna migración aplicada; las remotas aplican las mismas.
- III.3: secretos solo en `wrangler secret` y en los secretos de GitHub; nunca en el repo, los logs ni los checkpoints.
- IV.3: cada CA tiene una prueba o un comando.
- IV.4: código en inglés; docs y mensajes en español.
- V.3 y V.4: a `main` solo por PR. El push y el PR de esta rama los autoriza el usuario, y el merge lo decide él.
- V.5: los ADR de flujo de deploy y de respaldos los escribe el coordinador.

## Preguntas abiertas

- (ninguna que bloquee). Supuestos para el plan:
  - **S-1:** resuelto por U-10. El export bloquea la BD mientras dura, así que el `schedule` va en una hora de poco tráfico en México.
  - **S-2:** cómo crea `db:seed-admin` el admin contra la D1 remota (bindings remotos de `getPlatformProxy` o SQL generado + `wrangler d1 execute --remote`) lo decide el plan. El hash debe ser compatible con Better Auth, y el plan no depende de conocer el `BETTER_AUTH_SECRET` real.
  - **S-3:** el respaldo programado apunta a producción y no falla en ruido mientras producción no exista. El plan decide cómo, por ejemplo con una variable de repositorio que lo habilite.
