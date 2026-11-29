# T24 — Checkpoint de reviewer

- Fecha: 2026-11-28 18:04 CST (America/Mexico_City)
- Feature: 001-api-mvp
- Tarea: T24
- Rol: reviewer
- Estado: hecho
- Rama: `feat/001-t24-prod-deps`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T24`
- Commit base: `304e7a4`
- Último commit: `53ddb68ff6382cc79bec01553869c1e69d0501f2`
- Terminal Herdr: `t42` · Coordinador: `t1y` · Sesión Codex: `01a2249a-61ca-7f13-8eb1-0d76eaa9cc0b`

## Avance

- [x] Inicio registrado a las 18:00 CST: encargo, AGENTS, habilidades sdd/local-dates, referencia reviewer, constitución, flujo SDD e índice ADR leídos; rama/worktree correctos y árbol inicialmente limpio.
- [x] Leídos spec, plan (incluido diseño T24), tarjeta T24, encargo/checkpoint del implementer y ADR-0003/0007/0010.
- [x] Concord registrado; proximidad con T20a resuelta: archivos y worktrees distintos, sin conflicto de edición.
- [x] Revisados alcance, diff, autorías, hook, lockfile, README, CI y runtime.
- [x] Ejecutadas todas las verificaciones esperadas, instalación limpia y comprobación del bundle.

## Archivos pendientes (sin commit)

- Solo `specs/001-api-mvp/checkpoints/T24-review.md`, autorizado. No se editó código, no se crearon commits, no se hizo push ni se levantaron servidores dev.

## Pruebas

Todas las horas corresponden a 2026-11-28, CST (America/Mexico_City), obtenidas con `scripts/sdd/now.sh`.

| Comando / comprobación | Resultado | Hora |
|---------|-----------|------|
| `pwd`, `git rev-parse --abbrev-ref HEAD`, `git status --short` inicial | Worktree/rama correctos, árbol limpio | 18:00 |
| `pnpm install --frozen-lockfile` inicial | Exit 0; pnpm 11.4.0 | 18:01 |
| `pnpm lint` | Exit 0; arquitectura y formato verdes | 18:01 |
| `pnpm typecheck` | Exit 0; svelte-check sin errores ni avisos | 18:01 |
| `pnpm test` | Exit 0; 1195 pruebas: shared 131, db 56, server 1008 | 18:02 |
| `pnpm build` | Exit 0; adaptador Cloudflare completado | 18:02 |
| `pnpm audit --prod` (sin filtro de severidad) | Exit 0; cero avisos | 18:02 |
| `pnpm why --prod drizzle-kit` | Exit 0; salida vacía | 18:02 |
| `pnpm why drizzle-kit` | Exit 0; 0.31.11 en dev de @fo/db y CLI legacy de @fo/server | 18:02 |
| `pnpm db:generate && git diff --exit-code packages/db` | Exit 0; ninguna deriva | 18:02 |
| `pnpm exec eslint .pnpmfile.cjs && pnpm exec prettier --check .pnpmfile.cjs` | Exit 0 | 18:02 |
| Árbol limpio desde `git archive HEAD`; `pnpm install --frozen-lockfile` | Exit 0; 471 paquetes, sin node_modules previo; store compartido | 18:02 |
| En copia limpia: `pnpm install --lockfile-only --offline` y `cmp` con lockfile revisado | Exit 0; lockfile idéntico | 18:02 |
| Comparación exacta de lockfile contra base, normalizando únicamente cambios autorizados | Verde; ninguna versión cambia | 18:02 |
| `pnpm audit --json` completo | Exit 1; 37 avisos preexistentes: 4 bajos, 12 moderados, 19 altos, 2 críticos | 18:02 |
| `git diff 304e7a4..HEAD --check`, `git diff --check`, `scripts/sdd/check.sh` | Exit 0 | 18:02 |
| Búsqueda sin ignores en Better Auth 1.7.28 y paquetes @better-auth 1.7.28 | Sin referencias a drizzle-kit, incluido drizzle-adapter | 18:01–18:02 |
| Inspección de bundle, AST de 38 JS y fuentes de 19 sourcemaps | Sin cadenas ejecutables ni fuentes de drizzle-kit; únicamente comentarios de drizzle-orm | 18:03 |

Logs locales de lint/tipos/test/build/audit/grafo/migraciones/formato: `/tmp/fo-t24-review-check-{0..8}.log`. Instalación limpia: `/tmp/fo-t24-review-clean-install.log`; copia: `/tmp/fo-t24-review-clean-9JtVwa`. Regeneración: `/tmp/fo-t24-review-regenerate.log`. Auditoría completa propia: `/tmp/fo-t24-review-audit-full.json`; conteos iguales a reportes inicial/final del implementer en `/tmp/fo-t24-audit-{before,after}-full.json`.

## Evidencia de revisión

- **Alcance y commits:** `304e7a4..53ddb68` cambia únicamente `.pnpmfile.cjs`, `pnpm-lock.yaml`, la nota de Desarrollo de `README.md` y el checkpoint del implementer. `d4311d5` y `53ddb68` usan Conventional Commits en español; autor y committer son `Draggodeidad <antonioimanol7@gmail.com>`, sin `Co-authored-by`.
- **Hook:** `.pnpmfile.cjs:4` exige nombre `better-auth` y versión `1.7.28`; líneas 5–6 eliminan únicamente `drizzle-kit` de `peerDependencies` y `peerDependenciesMeta`. Devuelve el paquete sin tocar otras dependencias. No hay ignores de auditoría, versiones nuevas ni `--no-optional`.
- **Lockfile:** solo desaparece ese peer de la metadata de Better Auth, de su resolución en el importer y de su snapshot de runtime; aparece `pnpmfileChecksum`. Ningún paquete cambia de versión; generación reproducible en copia limpia y congelada inicial/final válidas. La reproducción usa el store compartido, no una descarga nueva de todos los paquetes.
- **Runtime:** `packages/server/src/auth/better-auth.ts:9–17` usa Better Auth, adaptador Drizzle, API y plugins admin/twoFactor/captcha. No aparece `drizzle-kit` en ningún archivo de `better-auth/dist` ni en los paquetes @better-auth 1.7.28 instalados; el adaptador reexporta `@better-auth/drizzle-adapter`. Suite de auth/users y demás pruebas en verde. En `apps/web/.svelte-kit/cloudflare/**`, las únicas coincidencias son dos comentarios de documentación de drizzle-orm en `worker/server/entries/hooks.server.js:2975` y `:2991`, y su sourcemap; no son importaciones. AST sin cadenas de drizzle-kit y sourcemaps sin fuentes de ese paquete.
- **CI:** `.github/workflows/ci.yml:35` ejecuta `pnpm install --frozen-lockfile` desde raíz; `.npmrc` y workspace no desactivan pnpmfile. El `--audit-level high` de la línea 50 ya existe en `304e7a4`; T24 no añade ni relaja ese filtro. La auditoría local de producción se verificó sin filtro y da cero. No se ejecutó GitHub Actions remoto; se ejecutaron localmente sus pasos exigidos.
- **Lint/formato:** el CommonJS pasa ESLint y Prettier explícitos. El lint raíz incluye ESLint y arquitectura; su enumeración de Prettier no incluye el hook, por lo que se comprobó aparte. `scripts/check-architecture.mjs` permanece idéntico y pasa.
- **README:** líneas 39–44 explican el peer opcional resuelto por pnpm, la versión afectada, la conservación de drizzle-kit dev y su retirada al actualizar Better Auth/pnpm cuando grafo y auditoría sigan correctos sin hook. Sin datos sensibles.
- **Constitución:** el diff no añade rutas, entradas, consultas ni módulos de aplicación; no introduce cambios en capas, Zod, requireRole o tipos estrictos. La suite existente, incluida la matriz de permisos, pasa. Migraciones sin cambios. No hay secretos nuevos en los archivos revisados ni en este checkpoint.

## Hallazgos

Ningún hallazgo bloqueante ni menor. Los 37 avisos de la auditoría completa son preexistentes y corresponden al alcance de desarrollo; la auditoría de producción exigida queda en cero. No requieren ampliar T24.

## Veredicto

**aprobado**. CA-22 y los criterios de T24 verificados localmente; sin cambios solicitados.

## Bloqueo

ninguno

## Siguiente acción

Coordinador t1y: verificar este checkpoint y el diff `304e7a4..53ddb68ff6382cc79bec01553869c1e69d0501f2`; integrar por el flujo SDD y ejecutar la validación integrada. El reviewer no integra ni crea commits.
