# Fuerza Obradorista — Portal web institucional

Portal oficial con sitio público de noticias y panel de administración (CMS),
sobre SvelteKit + Hono en Cloudflare Workers, D1 y R2.

- Planeación completa: [`PROYECTO.md`](./PROYECTO.md)
- Esquema de base de datos de referencia: [`database.sql`](./database.sql)
- Principios del proyecto: [`docs/constitution.md`](./docs/constitution.md)

Estado: planeación aprobada; el código empieza en la Fase 0 (`PROYECTO.md` §20).

## Desarrollo con SDD

El trabajo se hace con Specification-Driven Development: cada feature pasa por
spec → plan → tasks → implementación → revisión → validación integrada, en
`specs/NNN-slug/`. Procedimiento: [`docs/sdd-workflow.md`](./docs/sdd-workflow.md).

Claude Code coordina; Codex CLI planea, implementa y revisa en terminales de Herdr (`hc`).

```sh
# Requisitos: claude, codex (con sesión iniciada), hc + herdr-app, git
claude --agent coordinator          # dentro de una terminal de Herdr
> /feature Fase 0: monorepo pnpm y hola mundo en Workers   # abrir una feature
> /sdd-implement 001-fase-0                                # siguiente tarea lista
> /sdd-resume 001-fase-0                                   # retomar tras una interrupción
```

Utilidades: `scripts/sdd/status.sh` (estado de ramas, worktrees, checkpoints y
terminales), `scripts/sdd/check.sh` (valida la estructura SDD).

## Desarrollo

Requisitos: Node **26.2.0** (`nvm use`) y pnpm **11.4.0**. No se necesita
una cuenta de Cloudflare para instalar, compilar ni probar: D1 y R2 se emulan
localmente. La app usa SvelteKit **3.4.1** y el adaptador Cloudflare **9.0.1**.
Las versiones de dependencias están fijadas en los manifiestos y
`pnpm-lock.yaml`.

El hook de `.pnpmfile.cjs` quita el peer opcional `drizzle-kit` de
`better-auth@1.7.28`: pnpm 11.4.0 lo incorpora al grafo de producción aunque
solo se necesita para generar migraciones en desarrollo. `@fo/db` conserva
`drizzle-kit` en sus dependencias de desarrollo. Al actualizar Better Auth o
pnpm, revalidar y retirar el hook cuando `pnpm why --prod drizzle-kit` quede
vacío sin él y `pnpm audit --prod` siga sin avisos.

```sh
pnpm install --frozen-lockfile
cp .dev.vars.example apps/web/.dev.vars
# Sustituir el marcador BETTER_AUTH_SECRET por un valor local aleatorio.
pnpm dev
# En otra terminal:
curl -s http://localhost:5310/api/health
# {"status":"ok"}
```

Vite usa el puerto **5310** y el platform proxy del adaptador Cloudflare.
`hooks.server.ts` delega `/api/*` y `/media/*` a Hono con los bindings `env`
y `waitUntil` de `cloudflare:workers`, mediante un contexto creado por petición.
Para detenerlo, usar Ctrl+C. `.dev.vars` se mantiene
fuera de Git; Turnstile usa únicamente claves públicas de prueba en local.
Los IDs D1 y nombres R2 son marcadores locales; staging y producción tienen
bindings separados y requieren su configuración real antes de desplegar.

| Script | Uso |
| --- | --- |
| `pnpm dev` | SvelteKit + API con D1/R2 locales en `http://localhost:5310` |
| `pnpm build` | Compilar el Worker y los assets de SvelteKit |
| `pnpm lint` | ESLint, reglas de capas y formato Prettier |
| `pnpm format` | Aplicar formato al código y configuración |
| `pnpm typecheck` | TypeScript estricto y svelte-check |
| `pnpm test` | Unitarias y pruebas del Worker con Miniflare |
| `pnpm --filter @fo/server test -- health` | Filtrar pruebas por ruta o archivo (también funciona en `@fo/db` y `@fo/shared`) |
| `pnpm --filter @fo/web types` | Regenerar los tipos de bindings tras cambiar Wrangler |
| `pnpm db:generate` | Generar migraciones con `packages/db/drizzle.config.ts` (T01) |
| `pnpm db:migrate:local` | Aplicar migraciones a D1 local (T01) |
| `pnpm db:seed` | Cargar datos locales de demostración (T01) |
| `pnpm db:seed-admin` | Crear el primer admin con `packages/server/scripts/seed-admin.ts` (T05) |
| `pnpm api:smoke` | Verificar la API por HTTP con `scripts/api-smoke.mjs` (T16) |

Verificación desde un clon limpio:

```sh
pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build
scripts/sdd/check.sh
```

Los scripts marcados T01, T05 y T16 quedan declarados para esas tareas;
requieren sus implementaciones. La API inicial solo expone `/api/health`.

## API: levantar y verificar

Usa un **clon local desechable**, Node y pnpm de la sección Desarrollo. El smoke
crea y publica contenido de prueba, cambia la contraseña temporal y activa 2FA.
Los contratos completos están en [`docs/api/`](./docs/api/README.md).

```sh
git clone <URL-del-repositorio> fuerza-obradorista-api
cd fuerza-obradorista-api
# Selecciona la rama integrada que vas a verificar.
pnpm install --frozen-lockfile
cp .dev.vars.example apps/web/.dev.vars
node --input-type=module <<'JS'
import { randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
const file = 'apps/web/.dev.vars';
const vars = readFileSync(file, 'utf8').replace(
  'REEMPLAZAR_POR_UN_SECRETO_LOCAL_ALEATORIO', randomBytes(48).toString('hex'),
);
writeFileSync(file, vars + '\nBETTER_AUTH_URL=http://127.0.0.1:5316\nPUBLIC_SITE_URL=http://127.0.0.1:5316\nMEDIA_BASE_URL=http://127.0.0.1:5316\n', { mode: 0o600 });
JS
pnpm lint && pnpm typecheck && pnpm test && pnpm build
pnpm db:migrate:local
pnpm db:migrate:local # Debe indicar que no hay migraciones pendientes.
# Opcional: datos de demostración; las categorías y ajustes ya vienen en migraciones.
# pnpm db:seed
read -r -p 'Correo del admin local: ' ADMIN_EMAIL
read -r -s -p 'Contraseña temporal (12–128 caracteres): ' ADMIN_PASSWORD; printf '\n'
read -r -s -p 'Contraseña nueva distinta (12–128 caracteres): ' SMOKE_NEW_PASSWORD; printf '\n'
export ADMIN_EMAIL ADMIN_PASSWORD SMOKE_NEW_PASSWORD
pnpm db:seed-admin
```

Conserva esa terminal para ejecutar el smoke y abre otra para el servidor:

```sh
cd fuerza-obradorista-api/apps/web
pnpm exec vite dev --host 127.0.0.1 --port 5316 --strictPort
```

En la primera terminal, desde la raíz del clon:

```sh
API_BASE_URL=http://127.0.0.1:5316 pnpm api:smoke
pnpm audit --prod
scripts/sdd/check.sh
unset ADMIN_EMAIL ADMIN_PASSWORD SMOKE_NEW_PASSWORD
```

El smoke sale al primer fallo con código distinto de cero e identifica el paso
y el estado HTTP, sin imprimir credenciales, cookies, códigos ni respuestas.
Usa `fetch`, `node:crypto` (TOTP RFC 6238) y `node:zlib` para generar un PNG mínimo;
no requiere dependencias adicionales. Recorre login → cambio de contraseña si
es temporal → activación y login con 2FA → crear/editar/publicar nota → subir
medio y asignar portada → crear/publicar álbum con foto → redes → ajustes →
consultar las filas correspondientes de bitácora → cerrar sesión. La nota se
publica después de subir y asignar su portada.

`API_BASE_URL` toma por defecto `http://127.0.0.1:5316`; debe coincidir con
`BETTER_AUTH_URL` y el origen del servidor. El archivo `.dev.vars` permanece
ignorado por Git. Las claves incluidas y el token del smoke son los
[valores públicos de prueba de Turnstile](https://developers.cloudflare.com/turnstile/troubleshooting/testing/);
el servidor necesita conexión a su verificador. El smoke está pensado para un
admin recién sembrado: no imprime ni conserva el secreto TOTP ni los códigos de
respaldo generados. Para repetir sobre una cuenta con 2FA ya configurado,
proporciona `SMOKE_TOTP_SECRET` y la contraseña actual en `ADMIN_PASSWORD`, o usa
otro clon desechable con un admin nuevo. Detén Vite con **Ctrl+C** al terminar.

## Frontend

La aplicación está en `apps/web`. Ejecuta `pnpm install --frozen-lockfile` y `pnpm dev` para desarrollo. `pnpm --filter @fo/web check` comprueba Svelte y tipos; `pnpm --filter @fo/web test` ejecuta las pruebas de componentes. `pnpm frontend:tokens` revisa los valores visuales frente al sistema de diseño. Las fuentes locales se regeneran con `node scripts/frontend/subset-fonts.mjs`.
