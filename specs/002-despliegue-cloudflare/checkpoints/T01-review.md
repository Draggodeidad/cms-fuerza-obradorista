# T01 — Checkpoint de reviewer

- Fecha: 2026-11-29 01:37 CST (America/Mexico_City)
- Feature: 002-despliegue-cloudflare
- Tarea: T01
- Rol: reviewer
- Estado: hecho
- Rama: `feat/002-t01-deploy-config`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T01`
- Commit base: `e46f65b4cfa1b8be9be16c9c3041d599ab10ae16`
- Último commit: `12c2ab4bd67be3687dfdaa494215f97d1660cccd`
- Terminal Herdr: `t4v` (coordinador `t4r`) · Sesión Codex: `01a22639-6b7c-7a70-aea8-cdef17c35fbd`; Concord `codex:5375eab0`.

## Avance
- [x] Encargo, AGENTS.md, referencia reviewer, constitución, flujo SDD y catálogo ADR leídos; worktree y rama verificados; Concord iniciado sin solapamientos.
- [x] Documentos, alcance, commits y diff revisados: seis archivos autorizados; lockfile y tipos sin diff; tres commits con identidad Draggodeidad y mensajes Conventional Commits en español, sin coautorías.
- [x] Ejecutar pruebas del encargo y comprobaciones adicionales locales.
- [x] Registrar hallazgos y veredicto e informar a `t4r` con `hc send` (exit 0, started=true).

## Archivos pendientes (sin commit)
- `specs/002-despliegue-cloudflare/checkpoints/T01-review.md`: único archivo modificado por el reviewer; entrega final sin commits. Ningún otro cambio versionable; lockfile intacto.

## Pruebas
| Comando | Resultado | Hora |
|---------|-----------|------|
| `pwd` y `git rev-parse --abbrev-ref HEAD` | Coinciden con el encargo. Estado inicial limpio. | 01:34 CST |
| `pnpm install --frozen-lockfile` | PASS; sin cambios de lockfile. | 01:34 CST |
| `pnpm lint` | PASS; arquitectura y formato. | 01:34 CST |
| `pnpm typecheck` | PASS; Svelte: cero errores y advertencias. | 01:34 CST |
| `git diff --check` y comparación lockfile contra base | PASS. | 01:34 CST |
| `git check-ignore` de `.dev.vars`, variantes y ejemplos en raíz/apps/web | Vars ignoradas; ambos ejemplos permitidos. | 01:34 CST |
| `pnpm --filter @fo/web exec wrangler d1 migrations list DB --local` | PASS; lista las tres migraciones del DB local, sin acceso remoto. | 01:35 CST |
| `pnpm -r --if-present test` (dentro de `pnpm test`) | PASS: shared 134, db 56, server 1172. | 01:35 CST |
| `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` | PASS, exit 0; incluye 30 pruebas deploy, build local y fixtures cero/una/varias pruebas/fallo. | 01:36 CST |
| Inspección manual y escáner específico del diff | Sin secretos reales detectados, sin coautorías. Solo site key pública staging y valores ficticios de prueba. | 01:36 CST |
| Proxy local ad hoc con `node --input-type=module` | Fallo del arnés: el worker de Wrangler hereda ese flag y ejecuta código CommonJS con `require`; repetir sin ese flag. No se modificó código. | 01:36 CST |
| Proxy del seed local sin `--input-type=module` (`getPlatformProxy`, fuente explícita, misma persistencia, `remoteBindings:false`, `envFiles:[]`) | PASS; consulta de solo lectura `sqlite_master` contra DB y dispose correcto. | 01:36 CST |
| `CLOUDFLARE_ENV=staging pnpm build` y dry-run staging con outdir temporal | PASS, exit 0; DB, MEDIA, ASSETS y vars de staging. | 01:36 CST |
| Validador staging con `DEPLOY_ALLOW_PLACEHOLDERS=true` | Exit 0 y advertencia «Pendiente». | 01:37 CST |
| Validador staging sin modo pendiente | Exit 1, mensaje fijo sin valores. | 01:37 CST |
| Validador production sobre build staging, aun permitiendo rellenos | Exit 1, mensaje fijo sin valores. | 01:37 CST |
| `CLOUDFLARE_ENV= pnpm build`; inspección del output y comparación estructural de fuente local contra base | PASS; build final local y fuente idéntica salvo `assets.directory`. | 01:37 CST |
| `git status --short` y `git diff --check` finales | Solo checkpoint reviewer sin seguimiento; sin errores. | 01:37 CST |

## Evidencia de revisión
- CA-1 se revisa solo en estructura y CA-2 solo en scripts, conforme al ajuste del coordinador; rellenos esperados para T10/T09, sin operaciones de cuenta.
- Fuente local idéntica salvo retirada de `assets.directory`; fecha y flags intactos. Adapter 9 genera `main` y `assets.directory` en el output y la redirección para Wrangler.
- Cada entorno remoto repite bindings/vars; `assets` por entorno mantiene local sin `run_worker_first` y reserva API/medios remotos. Es válido según esquema de Wrangler instalado (`RawEnvironment.assets`).
- Validador lee fuente pública y output redirigido, compara DB/vars, comprueba main/assets existentes y origen HTTPS exacto. CLI con salida fija y sin loaders de secretos. El modo pendiente se aplica al final, después de estructura.
- Fixtures cubren ambos entornos, cruces, rellenos, URLs inválidas, configs ausentes/malformadas, salida segura y descubrimiento con cero/una/varias pruebas y fallo del hijo.
- Documentación contrastada: [configuración de Wrangler](https://developers.cloudflare.com/workers/wrangler/configuration/#assets) y [buenas prácticas Workers](https://developers.cloudflare.com/workers/best-practices/). `assets.directory` es opcional con el plugin; `run_worker_first` admite patrones. Fuente instalada Wrangler confirma `assets` heredable; repetir el bloque por entorno es correcto para preservar comportamiento local. Tipos publicados consultados mediante `npm pack` fuera del repo; no se añadieron dependencias.
- CA-14: sin servidor dev ni creación de admin, según encargo. Scripts locales y código del seed intactos; la fuente local preserva DB/vars/persistencia y el proxy local funciona. No se acredita un arranque real de `pnpm dev` ni una siembra de admin.

## Hallazgos
- **nota · `package.json:22`**: `test:deploy` concentra descubrimiento, lanzamiento y manejo de códigos en un `node -e` entre comillas simples; funciona en Bash/Linux verificado, pero dificulta mantenimiento y depende del shell POSIX (también por `CLOUDFLARE_ENV=`). Reproducción/inspección: leer `scripts["test:deploy"]`; la prueba temporal ejecuta ese bloque con cero/uno/varios archivos y un fallo. Corrección sugerida opcional: extraer a `scripts/run-deploy-tests.mjs`, iniciar build con `spawnSync` y `env: { ...process.env, CLOUDFLARE_ENV: '' }`, y ejecutar después las rutas descubiertas. No se comprobó Windows ni se considera requisito del encargo.

## Veredicto
**aprobado** para el alcance T01: sin bloqueantes ni hallazgos menores; una nota opcional de mantenimiento. No acredita CA-1 final ni creación/migración/deploy remoto: rellenos de T10/T09 autorizados por el encargo. No se tocaron cuentas, secretos, código, commits ni ramas remotas.

## Bloqueo
ninguno

## Siguiente acción
Coordinador notificado por `hc send t4r` con resultado aprobado (exit 0). Siguiente paso del coordinador: verificar este checkpoint y continuar la integración SDD de T01; valorar opcionalmente la nota de `package.json:22`.
