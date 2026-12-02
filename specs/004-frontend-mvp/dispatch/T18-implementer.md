# Encargo T18 — implementer

- Feature: 004-frontend-mvp
- ID: T18 (P-02 Inicio)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `BASE_AL_DESPACHAR`
- Rama: `feat/004-t18-dashboard`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T18`
- Documentos (solo lectura): `specs/004-frontend-mvp/spec.md`, `plan.md` (§Diseño, §Pruebas, §Protocolo de diseño en tres capas, §Propiedad de archivos), tarjeta T18 (abajo), `docs/constitution.md`, `docs/adr/0026*.md`, `docs/adr/0036*.md`, `docs/api/**`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/inventario-pantallas.md` (P-02 completa y los componentes compartidos de estado y badge), `docs/frontend/skills.md`, `docs/frontend/herramientas.md`
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - `apps/web/src/routes/admin/(session)/(panel)/(gated)/+page.*`
  - `apps/web/src/lib/components/admin/dashboard/**`
  - `packages/shared/src/ui-text/dashboard.ts`
  - `apps/web/e2e/t03-session.e2e.ts` (solo para adaptar las pruebas que dependen de la página provisional; ver abajo)
  - `apps/web/e2e/t18-*.e2e.ts`
  - `apps/web/e2e/shots/t18.shots.ts`
  - `specs/004-frontend-mvp/evidence/T18/**`
  - `specs/004-frontend-mvp/checkpoints/T18.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T18`
  - `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T18 pnpm --filter @fo/web test:e2e t18- && scripts/frontend/screenshots.sh T18 && scripts/frontend/screenshots.sh T18 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T18.md`
  - `FO_TASK=T18 pnpm --filter @fo/web test:e2e` (suite completa, una vez al final) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T18.md` (plantilla `specs/_templates/checkpoint-worker.md`, más `## Skills`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

#### T18 — P-02 Inicio
- **Objetivo:** retomar lo pendiente y crear contenido.
- **Rama:** `feat/004-t18-dashboard` · **Tanda:** 4 · **Tamaño:** S · **Puerto:** 5218 (`preview` 5418)
- **Depende de:** T05
- **Inventario:** P-02
- **Criterios:** CA-4, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/admin/(session)/(panel)/(gated)/+page.*`, `apps/web/src/lib/components/admin/dashboard/**`, `packages/shared/src/ui-text/dashboard.ts`.
- **Entregable:**
  - Accesos rápidos, recientes y borradores con `Promise.allSettled`.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** con datos, carga, vacío, error en una tarjeta.
- **Verificación:** VB con `t18`/`T18`.
- **Riesgos:** Dos listados independientes: un fallo no tumba al otro.

## Criterios de aceptación (texto de spec.md)

- **CA-4 (P-02 · T18)** — Inicio: «Nueva nota» y «Nuevo álbum», 5 recientes y 5 borradores; error por tarjeta con «Reintentar»; «Sin título» si `title` está vacío. · Verificación: VB con `t18`.
- **CA-43** — Solo tokens de `DESIGN.md`. · `scripts/frontend/check-tokens.sh`.
- **CA-44** — axe sin violaciones (WCAG 2.2 A/AA) en todas las pantallas y sus diálogos. · `pnpm --filter @fo/web test:e2e --grep @axe`.
- **CA-56** — El checkpoint del implementer registra Taste Skill, Impeccable y, si hay interacción o movimiento, Emil Kowalski: procedimientos, hallazgos corregidos y descartados con motivo (`AGENTS.md` §5). El review trae su propia pasada. · Sección `## Skills` en `checkpoints/TNN.md` y `TNN-review.md` (`grep -q '^## Skills'`).
- **CA-57** — Capturas de 375px y 1280px, y de los estados de la tarjeta, en `specs/004-frontend-mvp/evidence/TNN/`. · `scripts/frontend/screenshots.sh TNN --check`.

## Instrucciones

- **Antes de escribir código**, lee completos: `apps/web/AGENTS.md` (no se carga solo), `DESIGN.md`, las secciones citadas, `docs/frontend/skills.md`, `docs/frontend/herramientas.md`, `/home/dragodeidad/.agents/skills/design-taste-frontend/SKILL.md`, `/home/dragodeidad/.agents/skills/impeccable/SKILL.md` con `reference/craft-floor.md`, `reference/audit.md` y `reference/critique.md`, y `/home/dragodeidad/.agents/skills/emil-design-eng/SKILL.md`. Aplica solo lo que `docs/frontend/skills.md` marca como aplicable (sin gates, paletas, kits, `.taste-skill/` ni subagentes). Si una skill contradice `DESIGN.md` o `AGENTS.md`, ganan estos; la sugerencia queda como propuesta en el checkpoint.
- **Protocolo AGENTS.md §5** con autorrevisión y registro en `## Skills`.
- Sustituye la página provisional de T03 en `(gated)/+page.svelte` (encabezado «Panel», botón de desarrollo «Probar acceso» y enlace «Cuenta»). Encabezado de la página: «Inicio» (coincide con la miga y la navegación de T05).
- **`apps/web/e2e/t03-session.e2e.ts` depende de esa página provisional**: espera el encabezado «Panel», pulsa «Probar acceso» y sigue el enlace «Cuenta». Adáptalo sin perder lo que prueba cada caso: espera el encabezado «Inicio»; los 403 `PASSWORD_CHANGE_REQUIRED`/`TWO_FACTOR_REQUIRED` y el caso de lectura de sesión fallida se disparan con las peticiones reales del Inicio (`GET /api/admin/posts` interceptado antes de `goto`, o con el «Reintentar» de una tarjeta); «navegar no repite la lectura de sesión» usa el enlace «Cuenta» del menú o de la navegación de T05. Quita los `test.skip` de «solo en desarrollo» que dejen de aplicar. Corre `FO_TASK=T18 pnpm --filter @fo/web test:e2e t03-` además de `t18-`, y anota en el checkpoint qué cambiaste en cada caso.
- Datos (inventario P-02): `GET /api/admin/posts?pageSize=5` (recientes) y `GET /api/admin/posts?status=draft&pageSize=5` (borradores) con `Promise.allSettled`: cada tarjeta tiene su carga (esqueleto con proporción reservada, `admin/base/loading-skeleton`), su vacío («Aún no hay notas. Crea la primera.» / «No tienes borradores pendientes.», `admin/base/empty-state`) y su error con «Reintentar» que solo recarga esa tarjeta (`admin/base/error-notice`, con request-id). Un fallo no tumba la otra (E2E con `page.route` que falla solo una).
- 401 → A-07 (login con `redirectTo` seguro) y 403 `TWO_FACTOR_REQUIRED`/`PASSWORD_CHANGE_REQUIRED` → gates de T03 (`mapFailure`/`callAuth` existentes; no reimplementes la lógica de sesión).
- Filas: título (o «Sin título» si `title` está vacío), `admin/base/status-badge`, categoría y fecha relativa con los formateadores de `$lib/format`; la fila entera enlaza a `/admin/notas/{id}` con nombre accesible que incluye el título. «Ver todas» → `/admin/notas` y `/admin/notas?status=draft`.
- Accesos rápidos: «Nueva nota» → `/admin/notas/nueva`; «Nuevo álbum» → `POST /api/admin/albums` con `{}` y `goto('/admin/galeria/{id}')`, con estado ocupado (`aria-busy`, botón deshabilitado contra doble clic) y error visible si falla. En móvil van arriba como dos botones grandes; las listas se apilan.
- Si un acceso solo es de admin, no lo muestres al editor (P-02); en esta tarea no hace falta añadir accesos de admin.
- E2E con el servidor real y datos de la semilla, y con `page.route` para carga, vacío y error por tarjeta: espera `{ timeout: 30_000 }` tras cada navegación (Vite compila en frío; lo vimos en T04, T13 y T05).
- Reutiliza `ui/**` (T01), `admin/base/**` (T04) y lo de T03 sin modificarlos. Textos en el módulo `ui-text` de la tarea. Ningún texto de UI en el componente.
- Sin desborde horizontal a 375 (`scrollWidth` ≤ `clientWidth`, con prueba); objetivos ≥ 44 px medidos con desplazamiento; separación `gap-*` entre contenido y botones; nada que aparezca (carga, error) desplaza lo que el usuario está tocando; estados de error con icono.
- Puerto 5218 (preview 5418) con `scripts/frontend/dev.sh T18`; ciérralo al terminar. Capturas con `captureShot`. **Mira cada captura** en 375 y 1280 antes de entregar.
- **Trabaja por bloques con commit y no pares entre ellos.** Avisa solo al final; «bloqueado» únicamente si necesitas un archivo fuera de alcance, red o un permiso. Si una prueba falla, busca primero la causa en tu propio diff.
- Checkpoint al iniciar y después de cada avance: añade, no reescribas; `## Skills` con tabla completa en el último commit.
- Prohibido `package.json`, `pnpm-lock.yaml`, `DESIGN.md`, `AGENTS.md`, `packages/server/**`, `packages/db/**` y el resto de `packages/shared/**`. Un hueco de la API es un **bloqueo**.
- Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox. No imprimas `.dev.vars` ni cookies.
- Al terminar o bloquearte: `hc send t6g "T18 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T18.md"`.
