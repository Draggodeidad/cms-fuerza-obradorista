# Encargo T02 — implementer

- Feature: 004-frontend-mvp
- ID: T02 (Herramientas de prueba, datos de demostración y contexto de skills)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `9993f925b0247554dfea5ea67b01d5253038a79e`
- Rama: `feat/004-t02-tooling`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T02`
- Documentos (solo lectura): `specs/004-frontend-mvp/spec.md`, `specs/004-frontend-mvp/plan.md` (§Datos locales por worktree, §Puertos, §Pruebas y herramientas, §Pruebas por criterio, §Riesgos), `specs/004-frontend-mvp/tasks.md` (tarjeta T02, copiada abajo), `docs/constitution.md`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/inventario-pantallas.md`, `docs/frontend/skills.md`
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - `scripts/frontend/dev-env.sh`
  - `scripts/frontend/dev.sh`
  - `scripts/frontend/screenshots.sh`
  - `scripts/frontend/lighthouse.sh`
  - `scripts/frontend/lighthouse.mjs`
  - `scripts/frontend/bundle-budget.mjs`
  - `apps/web/scripts/**`
  - `apps/web/playwright.config.ts`
  - `apps/web/e2e/global-setup.ts`
  - `apps/web/e2e/fixtures/**`
  - `apps/web/src/lib/format/**`
  - `apps/web/src/lib/media.ts`
  - `apps/web/src/lib/media.test.ts`
  - `PRODUCT.md`
  - `docs/frontend/herramientas.md`
  - `apps/web/e2e/t02-*.e2e.ts`
  - `apps/web/e2e/shots/t02.shots.ts`
  - `specs/004-frontend-mvp/evidence/T02/**`
  - `specs/004-frontend-mvp/checkpoints/T02.md`
- Pruebas esperadas:
  - Los comandos de **Verificación** de la tarjeta, más `pnpm --filter @fo/web check && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && pnpm test && pnpm build && scripts/sdd/check.sh`.
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T02.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

#### T02 — Herramientas de prueba, datos de demostración y contexto de skills
- **Objetivo:** entorno local reproducible por worktree, con datos realistas y evidencia automática.
- **Rama:** `feat/004-t02-tooling` · **Tanda:** 1 · **Tamaño:** L · **Puerto:** 5202 (`preview` 5402)
- **Depende de:** T01
- **Criterios:** CA-28
- **Alcance:** `scripts/frontend/dev-env.sh`, `scripts/frontend/dev.sh`, `scripts/frontend/screenshots.sh`, `scripts/frontend/lighthouse.sh`, `scripts/frontend/lighthouse.mjs`, `scripts/frontend/bundle-budget.mjs`, `apps/web/scripts/**`, `apps/web/playwright.config.ts`, `apps/web/e2e/global-setup.ts`, `apps/web/e2e/fixtures/**`, `apps/web/src/lib/format/**`, `apps/web/src/lib/media.ts`, `apps/web/src/lib/media.test.ts`, `PRODUCT.md`, `docs/frontend/herramientas.md`.
- **Entregable:**
  - Scripts y proyectos de Playwright de plan §Pruebas y §Datos locales; `pnpm exec playwright install chromium`.
  - `seed-demo.ts` idempotente por la API real, con los casos límite del plan; cuentas en `apps/web/.wrangler/demo-accounts.json`.
  - Fixtures: `storageState` por rol, axe, doble de Turnstile, IP por worker, captura de violaciones de CSP, `mockApi()` para forzar estados y errores por `code`.
  - `lib/format` (fechas es-MX en `America/Mexico_City`, fecha relativa, rango, tamaño de archivo, `eventDate` S-36, conversión local ↔ UTC) y `lib/media` (`srcset` 400w/1920w), con pruebas.
  - `PRODUCT.md` según `docs/frontend/skills.md` (remite a `DESIGN.md`) y `docs/frontend/herramientas.md` (uso de cada script).
- **Skills:** no aplica (sin UI).
- **Evidencia:** muestra: `/` provisional en 375 y 1280 (prueba del script).
- **Verificación:** `scripts/frontend/dev-env.sh T02 && scripts/frontend/dev-env.sh T02` (segunda vez sin duplicados) · `pnpm --filter @fo/web test -- format media` · `pnpm --filter @fo/web test:e2e t02` · `scripts/frontend/screenshots.sh T02 && scripts/frontend/screenshots.sh T02 --check` · `git status --short` sin `.dev.vars` · `pnpm lint && pnpm typecheck`.
- **Riesgos:** Persistencia de D1/R2 de `getPlatformProxy` igual a la de Vite (como `seed-admin`). TOTP del admin demo. Red para `siteverify` y para descargar Chromium 1255.

## Criterios de aceptación (texto de spec.md)

- **CA-28 (T02)** — `scripts/frontend/{dev-env,dev,screenshots,lighthouse}.sh` y `bundle-budget.mjs` funcionan en un worktree nuevo; `db:seed-demo` deja datos realistas e idempotentes; Playwright y axe corren; `lib/format` y `lib/media` con pruebas; `PRODUCT.md` apunta a `DESIGN.md`. · Verificación: `scripts/frontend/dev-env.sh T02 && pnpm --filter @fo/web test:e2e t02 && scripts/frontend/screenshots.sh T02`.

## Instrucciones

- **Antes de escribir código**, lee completos: `apps/web/AGENTS.md` (no se carga solo), `DESIGN.md`, `docs/frontend/skills.md` y las secciones citadas del plan. Tarea sin UI: no se corren las skills. Para `PRODUCT.md`, lee `/home/dragodeidad/.agents/skills/impeccable/reference/init.md` y sigue `docs/frontend/skills.md` (marcador `<!-- impeccable:product-schema 1 -->`, inferencias como «según PROYECTO.md», sin repetir valores de `DESIGN.md`). Sin subagentes ni preguntas interactivas.
- Corre `pnpm install --frozen-lockfile` al empezar. Las dependencias ya están en el lockfile (T01); si falta alguna es un **bloqueo**: no edites `package.json`, `pnpm-lock.yaml` ni `pnpm-workspace.yaml`.
- Respeta los nombres y rutas de script que T01 dejó declarados en `package.json` (raíz) y `apps/web/package.json`.
- `scripts/frontend/dev-env.sh TNN`: crea `.dev.vars` (0600, nunca se sube ni se imprime), migra y siembra. Sembrar siempre **antes** de levantar el servidor. La semilla se niega a correr si el destino no es local.
- La semilla usa los servicios y la API **reales** (plan §Datos locales), sin escribir SQL de contenido a mano. Si la API no permite crear algún caso, no la cambies: anótalo y avisa.
- Puerto 5202 (preview 5402). El servidor se levanta solo con `scripts/frontend/dev.sh T02` y se cierra al terminar. Comprueba que no queda nada escuchando (`ss -ltnp`).
- Los scripts deben funcionar en **cualquier** worktree y en la raíz (`T00` → 5200/5400), con rutas relativas al repo, y fallar con mensaje claro si falta algo. `screenshots.sh --check` compara con las capturas declaradas, no con lo que haya en disco.
- El seed y los fixtures no imprimen contraseñas, TOTP, cookies ni secretos. `demo-accounts.json`, `.dev.vars` y `e2e/.auth/` nunca se suben.
- Prohibido tocar `packages/server/**`, `packages/db/**` y `packages/shared/**`.
- No edites `DESIGN.md` ni `AGENTS.md`.
- Si el sandbox no te da red (Chromium 1255, `siteverify`) o no puedes levantar workerd, es un **bloqueo**: para y avisa; no cambies permisos.
- Checkpoint al iniciar y después de cada avance verificable: rama, último commit, archivos sin commit, pruebas con resultado y hora, bloqueo y siguiente acción concreta.
- Valida contra la versión **instalada** las API de terceros (`node_modules`).
- Sin `any`, código en inglés, textos en español de México. Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Al terminar, árbol limpio.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol.
- Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox.
- Al terminar o bloquearte: `hc send t6g "T02 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T02.md"`.
