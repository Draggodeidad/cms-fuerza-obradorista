# T17 — Checkpoint de reviewer

- Fecha: 2026-11-28 10:34 CST (America/Mexico_City)
- Feature: 001-api-mvp
- Tarea: T17
- Rol: reviewer
- Estado: hecho
- Rama: `feat/001-t17-sveltekit-audit`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T17`
- Commit base: `6334b4adf854d208df45d110fac446dd5035ff72`
- Último commit revisado: `9c4be54c6cbd8e2172e9936e76332f2523b42cad`
- Terminal Herdr: `t2c` · Coordinador: `t1y`
- Sesión Codex: `01a222fe-cbec-7b42-8175-73f688bbf451` · Concord: `codex:6c655bd2`, tarea `T17-review`.

## Avance
- [x] Encargo reviewer e implementer, AGENTS.md, referencia reviewer, skills SDD/fechas, constitución, workflow (§1/7/8), spec, plan, tarjeta T17, checkpoint implementer e índice ADR leídos; ADR-0002/0003/0004/0007/0028 contrastados.
- [x] Pwd/rama correctos y árbol inicialmente limpio. Checkpoint inicial escrito antes de revisar. Concord registrado; solapamientos solo de directorio con checkpoints distintos, resueltos por inspección.
- [x] Diff completo y ambos commits revisados; solo 8 archivos del alcance, incluido checkpoint implementer. README cambia únicamente Desarrollo. Workspace y manifiesto server intactos.
- [x] Lockfile comparado por paquetes, snapshots e importers: solo Kit 2.70.4 → 3.4.1 y adapter 7.2.10 → 9.0.1 como cambios directos, exactos. Svelte 5.59.2, plugin 7.3.2, check 4.7.8, Vite 8.4.0, TS 6.0.3 y Wrangler 4.169.0 cumplen peers.
- [x] Nuevos transitivos justificados: cookie 2.0.2, magic-string 1.4.5, plugin Cloudflare 1.70.2 con Miniflare/workerd y binarios correspondientes, ws 8.22.0. Retirados Kit/adaptador antiguos, cookie/types antiguos, worktop/regexparam y workers-types antiguo exclusivo del adaptador. Ningún registro existente de packages/snapshots fue alterado; las sustituciones de snapshots Better Auth/CLI solo eliminan el peer opcional Kit 2 incompatible con Kit 3. Sin nuevas exclusiones/overrides.
- [x] Hook conserva delegación `/api/*` y `/media/*`; `ctx` y `props` se crean dentro de cada petición. Los imports oficiales env/waitUntil no almacenan datos de petición en el módulo.
- [x] Wrangler comparado programáticamente: idéntico a la base salvo eliminación de main; conserva DB/migrations_dir, MEDIA, vars, entornos, fecha fija, nodejs_compat y observability.enabled. Adaptador 9 genera `cloudflare/worker/wrangler.json` con `main: index.js` y rutas ajustadas.
- [x] Bindings siguen tipados mediante `src/worker-configuration.d.ts`: Cloudflare.Env incluye DB, MEDIA, ASSETS, vars y nombres de secretos. Workers-types instalado coincide con latest consultado; declara `env: Cloudflare.Env`. `tsc --showConfig` confirma archivo generado incluido y strict activo. App.Platform eliminado ya no representa la API vigente.
- [x] Instalación congelada y toda la cadena CA-1/auditoría alta verdes. Health por hook real en 5318; dev detenido y puerto cerrado.
- [x] Convenciones generales: checker de capas verde; sin cambios a repositories, entradas ni endpoints admin, por lo que Zod/requireRole/matriz de roles no requieren pruebas nuevas en T17. Sin any ni secretos introducidos. Ambos commits tienen autor y committer Draggodeidad <antonioimanol7@gmail.com>, Conventional Commits en español, sin Co-authored-by.

## Archivos pendientes (sin commit)
- `specs/001-api-mvp/checkpoints/T17-review.md`: único archivo añadido por esta revisión. Sin cambios de código, commits ni push.
- Estado local previo de Wrangler conservado fuera del repo en `/tmp/fo-t17-review-state-SiIS91/wrangler`. La herramienta rechazó `rm -rf`; se apartó el directorio sin borrarlo para probar desde estado ausente. Los nuevos artefactos locales están ignorados.

## Pruebas
Horas CST, America/Mexico_City; ejecutadas por este reviewer en el worktree indicado.

| Comando | Resultado | Hora |
|---------|-----------|------|
| `pwd; git rev-parse --abbrev-ref HEAD; git status --short` | worktree/rama correctos; limpio antes del checkpoint | 10:31 |
| `pnpm install --frozen-lockfile` | exit 0 | 10:31 |
| `pnpm lint` | exit 0; ESLint, arquitectura y Prettier | 10:32 |
| `pnpm typecheck` | exit 0; Svelte 0 errores/avisos | 10:32 |
| `pnpm test` | exit 0; 3/3 pruebas Worker; db/shared aún sin pruebas en esta base | 10:32 |
| `pnpm build` | exit 0; salida Worker del adaptador generada | 10:32 |
| `pnpm audit --prod --audit-level high` | exit 0; sin altas/críticas, 1 moderada | 10:32 |
| `pnpm peers check` | exit 0; sin incompatibilidades | 10:32 |
| `pnpm audit --prod` | exit 1 por única moderada preexistente esbuild | 10:32 |
| `pnpm db:migrate:local` con estado local previo apartado | exit 1: No migrations present; reconoce DB/config, sin error de main/configuración | 10:32 |
| `cd apps/web && pnpm exec vite dev --host 127.0.0.1 --port 5318 --strictPort` + curl de 127.0.0.1 y localhost | HTTP 200, application/json, cuerpo exacto `{"status":"ok"}` | 10:32 |
| Ctrl+C y `ss -ltnp 'sport = :5318'` | proceso terminado; sin listener | 10:32 |
| `pnpm --filter @fo/web exec tsc --showConfig` | strict true; incluye src/worker-configuration.d.ts | 10:33 |
| `scripts/sdd/check.sh`; `git diff --check 6334b4a..HEAD` | exit 0 | 10:33 |
| Comparaciones programáticas Wrangler/lockfile/commits y estado final | config preservada; esbuild antiguo sin cambios; identidades correctas; solo checkpoint pendiente | 10:33 |

## Compatibilidad y fuentes verificadas
- [Migración oficial Kit 3, adaptador Cloudflare](https://svelte.dev/docs/kit/migrating-to-sveltekit-3#Adapters-adapter-cloudflare): prescribe obtener env y waitUntil desde cloudflare:workers en lugar de platform; también justifica Handle desde kit/hooks y tsconfig desde $app/tsconfig.
- [Runtime APIs del adaptador](https://svelte.dev/docs/kit/adapter-cloudflare#Runtime-APIs): bindings mediante env y tipos generados con Wrangler. La guía también indica retirar main de la configuración al migrar al adaptador actual.
- [Cloudflare: waitUntil importado](https://developers.cloudflare.com/changelog/post/2025-08-08-add-waituntil-cloudflare-workers/): su semántica equivale a ctx.waitUntil y prolonga la ejecución de la petición activa. No es un método de ctx desestructurado que pierda this.
- Verificado además en el paquete instalado: adapter-cloudflare/index.js genera main y reemplaza el módulo virtual en la salida final. El hook en `.svelte-kit/cloudflare/worker/server/entries/hooks.server.js` importa el módulo real cloudflare:workers.
- `passThroughOnException` que lanza error es aceptable en esta app sin origen al que delegar; no se invoca en el flujo actual. `props: {}` es adecuado porque no hay service bindings con props ni consumidores de ese campo; no representa propiedades remotas originales. No se afirma compatibilidad con esos usos futuros.
- Límite de verificación: el adaptador oficial emula waitUntil como no-op en Vite dev (`src/virtual-cloudflare-workers.js:124`). El health valida ruteo; D1/R2 se verifican en pruebas Worker independientes, sin comprobar ejecución diferida tras respuesta. La semántica en producción se verificó por documentación y artefacto, sin despliegue remoto ni nueva prueba de tareas diferidas.

## Hallazgos
Sin hallazgos bloqueantes ni menores. Notas no bloqueantes:

- **nota — `pnpm-lock.yaml:2561`**: permanece esbuild 0.18.20 vulnerable a GHSA-67mh-4wv8-2f99 (moderada), vía server → better-auth → drizzle-kit → esm-loader → core-utils. Reproducción: `pnpm audit --prod` (exit 1). Ya existía en la base y está registrado en T17.md; no lo introdujo la subida. Seguimiento sugerido: actualizar esa cadena en tarea separada; no requiere corrección en T17.
- **nota — `apps/web/wrangler.jsonc:18`**: migración efectiva no verificable aún porque esta base no contiene packages/db/migrations. Reproducción: `pnpm db:migrate:local` termina con No migrations present, sin fallo de configuración. Seguimiento sugerido: integrar T01 y repetir migración desde cero en validación integrada; no requiere modificar esta config ni bloquea el criterio reducido del encargo.

## Bloqueo
Ninguno. La ausencia de migraciones y el no-op de waitUntil en dev quedan documentados como límites de prueba.

## Veredicto
**aprobado**. Cumple tarjeta T17, CA-1 y auditoría alta; mecanismo oficial por petición compatible con el objetivo de ADR-0002 y constitución II.4. Sin cambios requeridos en el diff revisado.

## Siguiente acción
Coordinador: verificar este checkpoint, integrar los commits T17 en serie según SDD y correr validación integrada, incluyendo `pnpm db:migrate:local` cuando T01 esté integrado. Coordinador notificado mediante `hc send t1y "T17 reviewer aprobado: specs/001-api-mvp/checkpoints/T17-review.md"`; comando exit 0 y respuesta started=true.
