# 004 — Frontend del MVP · Tareas

> Tablero del coordinador. **Solo Claude edita este archivo.**
> Commit base: el commit `docs(004): planear frontend MVP` en `feat/004-frontend-mvp` (desde `main` @ `f8b2bf7`); cada tarea usa como base la punta integrada al crear su worktree.
> Rama de integración: `feat/004-frontend-mvp` · Worktree: `../fuerza-obradorista.worktrees/004-TNN` (`scripts/sdd/new-worktree.sh 004-frontend-mvp TNN <slug>`), creado **después** de integrar sus dependencias.
> Planeado: 2026-11-30 00:13 CST (America/Mexico_City)

Estados: pendiente · lista · en-curso · en-revision · cambios · integrando · hecha · bloqueada

Abreviaturas: `W` = `apps/web` · `R` = `apps/web/src/routes` · `L` = `apps/web/src/lib` · `G` = `R/admin/(session)/(panel)/(gated)` · `UT` = `packages/shared/src/ui-text`. Las tarjetas traen las rutas literales.

| ID | Tarea | Depende de | Archivos previstos (resumen) | Criterios | Estado | Rama | Worker |
|----|-------|-----------|--------------------|-----------|--------|------|--------|
| T01 | Dependencias, tokens, fuentes, componentes `ui/` y esqueletos de texto | — | `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `.gitignore` … | CA-27, CA-43 | hecha | `feat/004-t01-tokens` | f004-t01-impl |
| TA1 | Carril api: `listCategories()` en la lectura pública | — | `packages/server/src/modules/posts/public-service.ts`, `packages/server/src/modules/posts/public-repository.ts`, `packages/server/src/public/index.ts`, `packages/shared/src/schemas/public.ts` … | CA-42 | hecha | `feat/004-ta1-list-categories` | f004-ta1-impl |
| T02 | Herramientas de prueba, datos de demostración y contexto de skills | T01 | `scripts/frontend/dev-env.sh`, `scripts/frontend/dev.sh`, `scripts/frontend/screenshots.sh`, `scripts/frontend/lighthouse.sh` … | CA-28 | hecha | `feat/004-t02-tooling` | f004-t02-impl |
| T03 | Capa de datos y sesión del panel, errores, toasts, Turnstile y CSP | T01, T02, T04 | `W/src/hooks.server.ts`, `W/vite.config.ts`, `L/server/csp.ts`, `L/server/csp.test.ts` … | CA-29, CA-30, CA-53 | hecha | `feat/004-t03-session` | f004-t03-impl |
| T04 | Catálogo vivo `/dev/ui` y componentes base del panel | T01, T02 | `R/dev/ui/+page.svelte`, `R/dev/ui/+page.ts`, `R/dev/ui/+layout.ts`, `R/dev/ui/sections/_*.svelte` … | CA-31 | hecha | `feat/004-t04-dev-ui` | f004-t04-impl |
| T05 | Shell del panel | T03, T04 | `R/admin/(session)/(panel)/+layout.svelte`, `R/admin/(session)/(panel)/+layout.ts`, `G/(solo-admin)/+layout.svelte`, `G/(solo-admin)/+layout.ts` … | CA-32 | hecha | `feat/004-t05-admin-shell` | |
| T06 | Shell público, SEO, 404 y error | T03, T04 | `R/+error.svelte`, `R/+page.svelte`, `R/(public)/+layout.server.ts`, `R/(public)/+layout.svelte` … | CA-22, CA-23, CA-33, CA-49 | hecha | `feat/004-t06-public-shell` |  |
| T07 | Contenido publicado y fachada de embeds | T03, T04 | `L/content/**`, `UT/content.ts` | CA-34 | hecha | `feat/004-t07-content-view` |  |
| T08 | Tabla con filtros y paginación | T05 | `L/components/admin/data-table/**`, `UT/data-table.ts` | CA-35 | hecha | `feat/004-t08-data-table` | f004-t08-fix |
| T09 | Diálogos, protección de cambios y sesión expirada | T05 | `L/components/admin/dialogs/**`, `L/drafts/**`, `UT/dialogs.ts` | CA-36 | hecha | `feat/004-t09-dialogs` |  |
| T10 | Compresión y subida de imágenes | T03, T04 | `L/components/admin/media/**`, `UT/upload.ts` | CA-37 | hecha | `feat/004-t10-uploader` | |
| T11 | Selector de imagen, texto alternativo y contenido por actualizar | T09, T10 | `L/components/admin/media-picker/**`, `UT/media.ts` | CA-38 | hecha | `feat/004-t11-media-picker` | |
| T12 | Editor de contenido Tiptap | T07, T11 | `L/components/admin/editor/**`, `UT/editor.ts` | CA-39 | hecha | `feat/004-t12-editor` | f004-t12-impl |
| T13 | Lista reordenable accesible | T04 | `L/components/admin/reorder/**`, `UT/reorder.ts` | CA-40 | hecha | `feat/004-t13-reorder` | f004-t13-impl |
| T14 | Estado editorial: transiciones, requisitos y dirección | T09 | `L/components/admin/editorial/**`, `UT/editorial.ts` | CA-41 | hecha | `feat/004-t14-editorial` | |
| T15 | P-01 Inicio de sesión y desafío 2FA | T03, T04 | `R/admin/login/**`, `L/components/admin/login-form/**`, `UT/login.ts` | CA-1 | hecha | `feat/004-t15-login` |  |
| T16 | P-15 Cambio obligatorio de contraseña | T03, T04 | `R/admin/(session)/cuenta/contrasena/**`, `L/components/admin/password-form/**`, `UT/password.ts` | CA-2 | hecha | `feat/004-t16-forced-password` |  |
| T17 | P-14 Mi cuenta y alta de 2FA | T05, T09, T16 | `R/admin/(session)/(panel)/cuenta/**`, `L/components/admin/two-factor/**`, `UT/account.ts`, `W/scripts/seed-demo.ts` (solo la cuenta `editor-2fa`) | CA-3 | hecha | `feat/004-t17-account` | f004-t17-rev |
| T18 | P-02 Inicio | T05 | `G/+page.*`, `L/components/admin/dashboard/**`, `UT/dashboard.ts` | CA-4 | hecha | `feat/004-t18-dashboard` | f004-t18-impl |
| T19 | P-03 Listado de notas | T08, T14 | `G/notas/+page.*`, `L/components/admin/posts-list/**`, `UT/posts-list.ts` | CA-5 | hecha | `feat/004-t19-posts-list` | f004-t19-rev |
| T20 | P-04 Editor de nota | T09, T11, T12, T14 | `G/notas/nueva/**`, `G/notas/[id]/**`, `L/components/admin/post-editor/**`, `UT/post-editor.ts` | CA-6 | hecha | `feat/004-t20-post-editor` | f004-t20-impl |
| T21 | P-05 Vista previa de nota | T05, T06, T07 | `R/admin/(session)/(sin-marco)/**`, `UT/preview.ts` | CA-7 | hecha | `feat/004-t21-preview` | coordinador (S) |
| T22 | P-06 Listado de álbumes | T08, T14 | `G/galeria/+page.*`, `L/components/admin/albums-list/**`, `UT/albums-list.ts` | CA-8 | hecha | `feat/004-t22-albums-list` |  |
| T23 | P-07 Editor de álbum | T11, T13, T14 | `G/galeria/[id]/**`, `L/components/admin/album-editor/**`, `UT/album-editor.ts` | CA-9 | hecha | `feat/004-t23-album-editor` | f004-t23-impl |
| T24 | P-08 Biblioteca de medios | T08, T11 | `G/medios/**`, `L/components/admin/media-library/**`, `UT/media-library.ts` | CA-10 | hecha | `feat/004-t24-media-library` | f004-t24-impl |
| T25 | P-09 Redes sociales | T09, T13, T05 | `G/(solo-admin)/redes/**`, `L/components/admin/social/**`, `UT/social.ts` | CA-11 | hecha | `feat/004-t25-social` | f004-t25-impl |
| T26 | P-10 Datos del sitio y P-12 Categorías | T09, T11, T12 | `G/(solo-admin)/sitio/**`, `L/components/admin/settings/**`, `L/components/admin/categories/**`, `UT/settings.ts` … | CA-12, CA-13 | hecha | `feat/004-t26-site-settings` | f004-t26-impl |
| T27 | P-11 Usuarios | T08, T09 | `G/(solo-admin)/usuarios/**`, `L/components/admin/users/**`, `UT/users.ts` | CA-14 | hecha | `feat/004-t27-users` | f004-t27-impl |
| T28 | P-13 Bitácora | T08 | `G/(solo-admin)/bitacora/**`, `L/components/admin/audit/**`, `UT/audit.ts` | CA-15 | hecha | `feat/004-t28-audit` | f004-t28-rev |
| T29 | S-01 Landing | T06, T07 | `R/(public)/+page.*`, `L/components/public/home/**`, `UT/public-home.ts`, `L/content/content-body.svelte` y `L/content/article-view.svelte` (ampliación 23:05); aserciones de `t03-csp.e2e.ts:61` y `t06-public.e2e.ts:18` (23:12) | CA-16, CA-47, CA-48, CA-50 | hecha | `feat/004-t29-home` | f004-t29-impl |
| T30 | S-02 Listado de notas | T06, TA1 | `R/(public)/notas/+page.*`, `L/components/public/posts/**`, `UT/public-posts.ts` | CA-17, CA-50, CA-51 | hecha | `feat/004-t30-public-posts` | `f004-t30-impl` (Codex) |
| T31 | S-03 Detalle de nota | T06, T07 | `R/(public)/notas/[slug]/**`, `L/components/public/post/**`, `UT/public-post.ts` | CA-18, CA-48, CA-49, CA-50, CA-51 | hecha | `feat/004-t31-public-post` | `f004-t31-rev` (Codex) |
| T32 | S-04 Listado de álbumes | T06 | `R/(public)/galeria/+page.*`, `L/components/public/albums/**`, `UT/public-albums.ts` | CA-19, CA-50 | hecha | `feat/004-t32-public-albums` | coordinador (S) |
| T33 | S-05 Álbum con visor | T06 | `R/(public)/galeria/[slug]/**`, `L/components/public/lightbox/**`, `UT/public-album.ts` | CA-20, CA-48, CA-49, CA-50, CA-51 | hecha | `feat/004-t33-lightbox` | `f004-t33-rev` (Codex) |
| T34 | S-06 Aviso de privacidad | T06, T07, T29 | `R/(public)/aviso-de-privacidad/**`, `UT/public-privacy.ts` | CA-21, CA-50 | hecha | `feat/004-t34-privacy` | coordinador (S) |
| T35 | S-09, S-10 y S-11: sitemap, robots y RSS | T06 | `R/(feeds)/**`, `W/static/robots.txt`, `scripts/deploy-smoke.mjs`, `scripts/deploy-smoke.test.mjs` … | CA-24, CA-25, CA-26, CA-52 | hecha | `feat/004-t35-feeds` | `f004-t35-impl` (Codex) |
| T36 | Guía del panel | T15–T28 | `docs/guia-del-panel.md`, `docs/guia-del-panel/**`, `scripts/frontend/check-guide.mjs` | CA-55 | hecha | `feat/004-t36-admin-guide` | coordinador (cambios) |
| T37 | Endurecimiento del frontend | T01–T36, TA1 | `W/e2e/critical/**`, `W/e2e/t37-*`, `W/e2e/shots/t37.shots.ts`, `docs/frontend/evidencia.md` … | CA-43, CA-44, CA-45, CA-46, CA-47, CA-48, CA-49, CA-50, CA-51, CA-52, CA-53, CA-54, CA-56, CA-57 | hecha | `feat/004-t37-hardening` | — |
| T38 | `fix`: `@fo/web lint` respeta el `.prettierignore` de la raíz | T01 | `apps/web/package.json` (solo el script `lint`) | VB | hecha | `feat/004-t38-web-lint` | f004-t38-impl |
| T39 | `fix`: el `fetch` del servidor reenvía la IP del cliente a la API | T03 | `W/src/hooks.server.ts` (solo `handleFetch`), `scripts/dev-headers.test.mjs` o `W/src/hooks.server.test.ts` | VB | hecha | `feat/004-t39-client-ip` |  |
| T40 | `fix`: prueba de alineación de tarjetas de T06 estable en `chromium-mobile` | T06 | `W/e2e/t06-public.e2e.ts`, `L/components/public/cards/**` (solo si el defecto es de la UI) | VB | hecha | `feat/004-t40-cards-test` |  |
| T41 | `fix`: el aviso de límite (429) de Mi cuenta limpia el error anterior | T17 | `R/admin/(session)/(panel)/cuenta/**`, `L/components/admin/two-factor/**`, `W/e2e/t17-account.e2e.ts` | VB | hecha | `feat/004-t41-account-429` | f004-t41-impl |
| T42 | `fix`: pruebas intermitentes de T18 (rutas en vuelo) y T13 (arrastre con ratón) | T13, T18 | `W/e2e/t18-dashboard.e2e.ts`, `W/e2e/t13-reorder.e2e.ts` | VB | hecha | `feat/004-t42-flaky-tests` | f004-t42-impl |
| T43 | `fix`: tarjetas móviles de la tabla sin contenedor con borde (T08) | T08 | `L/components/admin/data-table/**`, `W/e2e/t08-table.e2e.ts`, `W/e2e/shots/t08.shots.ts`, `E/T08/**` | CA-35 | hecha | `feat/004-t43-table-cards` |  |
| T44 | `fix`: prueba intermitente del selector móvil en el catálogo (T04) | T04 | `W/e2e/t04-catalog.e2e.ts` | VB | hecha | `feat/004-t44-catalog-select-test` |  |
| T45 | `fix`: diálogos a pantalla completa en móvil (opción `fullscreen`) | T09, T27 | `L/components/ui/dialog/**`, `L/components/ui/alert-dialog/**`, `L/components/admin/dialogs/**`, `R/admin/(session)/(panel)/(gated)/(solo-admin)/usuarios/**`, `W/e2e/t45-*.e2e.ts`, `W/e2e/shots/t45.shots.ts`, `E/T45/**` | VB | hecha | `feat/004-t45-fullscreen-dialogs` | f004-t45-impl |
| T46 | `fix`: la prueba de entrega de requisitos de T19 sigue al editor real de T20 | T19, T20 | `W/e2e/t19-posts.e2e.ts` | VB | hecha | `feat/004-t46-handoff-test` | f004-t46-impl |
| T47 | `fix`: la prueba de entrega de requisitos de T22 sigue al editor real de T23 | T22, T23 | `W/e2e/t22-albums.e2e.ts` | VB | hecha | `feat/004-t47-album-handoff-test` | f004-t47-impl |
| T48 | `fix`: axe espera el fin de las animaciones antes de analizar | T02 | `W/e2e/fixtures/axe.ts` | VB | hecha | `feat/004-t48-axe-animations` | f004-t48-impl |
| T49 | `fix`: `MediaEdit`, `conflict-dialog` y `session-expired-dialog` a pantalla completa en móvil (opción `fullscreen`) | T09, T11, T45 | `L/components/admin/media-picker/media-edit.svelte`, `L/components/admin/dialogs/{conflict,session-expired}-dialog.svelte` | VB | hecha | `feat/004-t49-media-edit-fullscreen` | coordinador (S) |
| T50 | `fix`: pruebas intermitentes de arrastre (T23) y de detalle de la biblioteca (T24) | T23, T24, T42 | `W/e2e/t23-editor.e2e.ts`, `W/e2e/t24-media.e2e.ts` | VB | hecha | `feat/004-t50-album-drag-test` | f004-t50-impl |
| T51 | `fix`: resolución de rutas en el servidor para que el JS público no crezca con cada ruta (CA-49) | T01, T33 | `W/vite.config.ts` | CA-49, VB | hecha | `feat/004-t51-server-routing` | `f004-t51-impl` (Codex) |
| T52 | `fix`: el verificador de presupuesto no exime `preload-helper` por nombre (CA-49) | T02, T33 | `scripts/frontend/bundle-budget.mjs` | CA-49 | hecha | `feat/004-t52-budget-preload-helper` | coordinador (S) |
| T53 | `fix`: `cross-spawn` vulnerable vía ESLint (`pnpm audit --prod`) | T01, T37 | `pnpm-workspace.yaml`, `pnpm-lock.yaml` | CA-53 | hecha | `feat/004-t53-cross-spawn` | coordinador (S) |
| T54 | `fix`: 500 intermitente por `state_read_outside_render` en el layout raíz | T01, T29 | `W/src/routes/+layout.svelte`, `W/src/routes/(public)/+page.svelte` | CA-51, CA-54 | hecha | `feat/004-t54-root-layout-state` | coordinador (S) |
| T55 | `fix`: el gate del panel responde 500 bajo carga (`readSession` ante una respuesta no OK de `get-session`) | T03, T05 | `W/src/lib/session/**`, `W/playwright.config.ts`, `packages/server/src/auth/better-auth.ts` … | CA-51, CA-54 | hecha | `feat/004-t55-session-under-load` | — |
| T56 | `fix`: el foco vuelve a `body` al cerrar «Tu sesión expiró» y «Hay cambios más recientes» (CA-45) | T09, T20, T37 | `W/src/lib/components/admin/dialogs/session-expired-dialog.svelte`, `…/conflict-dialog.svelte`, `W/e2e/t37-dialogs.e2e.ts` (solo quitar `fixme` de D5/D6) | CA-45 | hecha | `feat/004-t56-dialog-focus` | — |
| T57 | `fix`: `widget` de Turnstile no reactivo en `password-form.svelte` (única advertencia de `svelte-check`) | T16 | `W/src/lib/components/admin/password-form/**` | CA-51 | hecha | `feat/004-t57-password-widget` | — |
| T58 | `fix`: el uploader descarta `x-request-id` en errores 5xx por foto (propuesta de T23) | T10, T23 | `W/src/lib/components/admin/media/uploader.svelte` y su prueba | CA-23 | hecha | `feat/004-t58-upload-request-id` | — |
| T59 | Cobertura completa de CA-44 (axe en todos los diálogos) y CA-46 (movimiento reducido durante las transiciones) | T37 | `W/e2e/t59-*.e2e.ts`, `docs/frontend/evidencia.md` (filas CA-44/CA-46 y límites) | CA-44, CA-46 | en-revision | `feat/004-t59-a11y-coverage` | coordinador (integrada; se cierra con T61) |
| T60 | `fix`: 500 intermitente al arrancar en frío el servidor de desarrollo bajo concurrencia (`+layout.svelte`, `/dev/ui`) | T54 | `W/vite.config.ts` (solo `server.warmup`/`optimizeDeps`), `W/src/routes/+layout.svelte`, `W/playwright.config.ts` (solo `webServer`), `scripts/frontend/dev.sh` | CA-54 | hecha | `feat/004-t60-dev-cold-start` | — |
| T61 | `fix`: `scrollable-region-focusable` en la lista desplegable de `Select` (T59-D1, CA-44) | T59 | `W/src/lib/components/ui/select/**`, `W/e2e/t59-dialogs.e2e.ts` (solo los `fixme` de T59-D1), `docs/frontend/evidencia.md`, `apps/web/AGENTS.md` (una frase), `W/src/routes/+layout.svelte` (solo el comentario) | CA-44 | en-revision | `feat/004-t61-select-scroll-a11y` | coordinador (integrada; validación final en curso) |
| T62 | `fix`: el editor inserta la imagen sin `src` ni `alt` mientras carga el medio (axe `image-alt`, CA-44) | T11, T12 | `W/src/lib/components/admin/editor/node-views.ts` | CA-44 | en-revision | `feat/004-t62-editor-image-alt` | coordinador (integrada; validación final en curso) |

---

## Tandas de ejecución

Dos tareas de la misma tanda (o sin dependencia entre sí) no comparten archivos: está comprobado por script sobre los alcances literales (checkpoint, §Validación). Una tarea puede empezar en cuanto **sus** dependencias están `hecha`, sin esperar a que cierre la tanda.

| Tanda | Tareas (en orden de prioridad) | Empieza cuando | Notas |
|-------|-------------------------------|----------------|-------|
| 0 | **T01**, TA1 | ya | T01 es la única que toca `package.json` y el lockfile. TA1 es del carril api y no comparte archivos. |
| 1 | **T02** | T01 | Herramientas y seed. |
| 2 | **T04**, T03 | T02 (T03: T04) | Catálogo y después sesión, en serie (2026-11-30): T03 necesita la página `/dev/ui` para su evidencia. |
| 3 | **T05**, T10, T07, T06, T16, T15, T13 | T03 y T04 (T13: T04) | Shells y componentes. T10 y T07 alimentan el camino crítico. |
| 4 | **T09**, T08, T18, T29, T31, T30, T33, T35, T32, T34, T21 | T05 / T06 / T07 (T30 también TA1) | Primeras pantallas. |
| 5 | **T11**, T14, T17, T27, T28, T25 | T09 / T08 / T10 / T13 / T16 | |
| 6 | **T12**, T19, T23, T24, T22 | T11 / T14 / T08 | |
| 7 | **T20**, T26 | T12 | Las dos pantallas con Tiptap. |
| 8 | **T36** | T15–T28 | Guía. |
| 9 | **T37** | todas | Endurecimiento. Defectos → tareas `fix` T38+ seriales. |

**Capacidad:** como máximo **3 implementers activos**, más 1 reviewer por tarea en revisión (proceso Codex distinto). Con menos de ~15 % de cuota de 5 h no se abren implementers nuevos.

**Integración en serie** sobre `feat/004-frontend-mvp` (`git cherry-pick <base>..<rama>`), con la suite completa después de cada una.

**Camino crítico** (S=1, M=2, L=3; 28 puntos): `T01 (L) → T02 (L) → T04 (M) → T03 (L) → T05 (M) → T09 (M) → T11 (M) → T12 (L) → T20 (L) → T36 (M) → T37 (L)`.

**Puertos:** dev 5200 + NN · `preview` 5400 + NN · raíz 5200 / 5400. TA1 no usa.

---

## Tarjetas

Cada encargo copia el alcance y los criterios de su tarjeta. Reglas comunes a todas las tarjetas:

- **Además del alcance**, cada tarea de UI puede crear: `apps/web/e2e/tNN-*.e2e.ts`, `apps/web/e2e/shots/tNN.shots.ts`, `apps/web/src/routes/dev/ui/sections/tNN-*.svelte`, `specs/004-frontend-mvp/evidence/TNN/**` y `specs/004-frontend-mvp/checkpoints/TNN.md`. Las pruebas unitarias van junto al código, dentro del alcance.
- **Prohibido:** `packages/server/**`, `packages/db/**`, `packages/shared/src/**` fuera de `ui-text/` (salvo TA1), `package.json`, `pnpm-lock.yaml`, `DESIGN.md`, `AGENTS.md`.
- **Preparación:** `pnpm install --frozen-lockfile` (menos T01) y, desde T03, `scripts/frontend/dev-env.sh TNN`. Servidor solo con `scripts/frontend/dev.sh TNN`, en su puerto, cerrado al terminar.
- **VB (verificación base):** `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && pnpm --filter @fo/web test:e2e tNN- && scripts/frontend/screenshots.sh TNN && scripts/frontend/screenshots.sh TNN --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/TNN.md`, con el ID de la tarea.
- **Capturas:** siempre 375px y 1280px, JPEG ≤ 300 KB (S-50).

### T01 — Dependencias, tokens, fuentes, componentes `ui/` y esqueletos de texto
- **Objetivo:** que cualquier worker encuentre instalado todo lo que la feature necesita y use solo tokens.
- **Rama:** `feat/004-t01-tokens` · **Tanda:** 0 · **Tamaño:** L · **Puerto:** 5201 (`preview` 5401)
- **Depende de:** —
- **Criterios:** CA-27, CA-43, CA-56
- **Alcance:** `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `.gitignore`, `eslint.config.js`, `packages/config/**`, `apps/web/package.json`, `apps/web/vite.config.ts`, `apps/web/vitest.config.ts`, `apps/web/tsconfig.json`, `apps/web/components.json`, `apps/web/src/app.css`, `apps/web/src/app.html`, `apps/web/src/app.d.ts`, `apps/web/src/routes/+layout.svelte`, `apps/web/src/lib/utils.ts`, `apps/web/src/lib/hooks/**`, `apps/web/src/lib/assets/**`, `apps/web/src/lib/components/ui/**`, `packages/shared/src/ui-text/*.ts` (esqueletos), `scripts/frontend/check-tokens.sh`, `scripts/frontend/subset-fonts.mjs`, `README.md` (sección *Frontend*).
- **Entregable:**
  - Todas las dependencias de plan §Dependencias con versión exacta y **todos** los scripts: en `@fo/web` `dev, build, preview, check, typecheck, lint, test, test:e2e, types`; en la raíz `db:seed-demo`, `frontend:shots`, `frontend:lighthouse`, `frontend:tokens` (los que apuntan a archivos de T02 quedan declarados) y `check-tokens` dentro de `lint`.
  - `app.css`: `@theme` con cada token de `DESIGN.md` (colores, tipografía, radios, espacios, movimiento) más S-48, variables de shadcn mapeadas (S-47), utilidades tipográficas (`text-headline-lg`, `text-kicker`…), foco simple y doble, y reglas de `prefers-reduced-motion`.
  - Fuentes WOFF2 con subconjunto, `@font-face` con `swap` y respaldo métrico, precarga, licencias OFL.
  - Todos los componentes shadcn de plan §Dependencias con los tokens (estilos neutros reemplazados) y envoltorios de Formsnap. Alias `$lib`, `overrides` de `runed`.
  - `check-tokens.sh` con `--self-test`; `.gitignore` para `apps/web/e2e/.auth/`, `test-results/`, `playwright-report/`, `.impeccable/` (salvo `config.json`) y `.taste-skill/`.
  - Vitest con una prueba por componente crítico (botón, campo, diálogo).
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** ninguna (no hay pantallas; `/dev/ui` llega con T04).
- **Verificación:** `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm --filter @fo/web test && pnpm build && scripts/frontend/check-tokens.sh --self-test && pnpm audit --prod --audit-level high && scripts/sdd/check.sh` → verde; `pnpm test` → verde.
- **Riesgos:** Compatibilidad de versiones con Kit 3 (usar el spike T23 como base). El CLI de shadcn reintroduce rangos `^`: refijar. Versiones más nuevas que la antigüedad mínima de pnpm: agregar excepción puntual.

### TA1 — Carril api: `listCategories()` en la lectura pública
- **Objetivo:** que los chips de `/notas` muestren los nombres vigentes (S-31, aprobado por el usuario).
- **Rama:** `feat/004-ta1-list-categories` · **Tanda:** 0 · **Tamaño:** S · **Puerto:** no usa
- **Depende de:** —
- **Criterios:** CA-42
- **Alcance:** `packages/server/src/modules/posts/public-service.ts`, `packages/server/src/modules/posts/public-repository.ts`, `packages/server/src/public/index.ts`, `packages/shared/src/schemas/public.ts`, `packages/server/test/public/**`, `docs/api/public.md`, `packages/server/test/hardening/audit-coverage.test.ts` (ampliado 2026-11-30: inventario de servicios que exige la suite de la raíz).
- **Entregable:**
  - `listCategories()` en `createPublicReader` → `PublicCategory[]` (`{ slug, name }`, esquema estricto ya existente) por `sortOrder`, solo lectura, sin HTTP.
  - Prueba con categoría renombrada y orden; documentación en `docs/api/public.md`.
- **Skills:** no aplica (sin UI) · revisión con las reglas de la 001.
- **Evidencia:** no aplica.
- **Verificación:** `pnpm --filter @fo/server test -- public && pnpm --filter @fo/shared test && pnpm lint && pnpm typecheck` → verde.
- **Riesgos:** Reglas de la 001: capas, Zod, ADR-0025, sin importar repositorios ajenos. Sin migraciones ni endpoints.

### T02 — Herramientas de prueba, datos de demostración y contexto de skills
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

### T03 — Capa de datos y sesión del panel, errores, toasts, Turnstile y CSP
- **Objetivo:** un solo camino para pedir datos, traducir errores y decidir a dónde va cada sesión.
- **Rama:** `feat/004-t03-session` · **Tanda:** 2 · **Tamaño:** L · **Puerto:** 5203 (`preview` 5403)
- **Depende de:** T01, T02, T04 (2026-11-30: su evidencia es `/dev/ui#t03` y la página la crea T04)
- **Inventario:** C-21, C-22, C-23, C-25
- **Criterios:** CA-29, CA-30, CA-53, CA-56, CA-57
- **Alcance:** `apps/web/src/hooks.server.ts`, `apps/web/vite.config.ts` (solo `csp`), `apps/web/src/lib/server/csp.ts`, `apps/web/src/lib/server/csp.test.ts`, `apps/web/src/lib/api-client/**`, `apps/web/src/lib/session/**`, `apps/web/src/lib/components/admin/turnstile/**`, `apps/web/src/lib/components/admin/toaster/**`, `apps/web/src/routes/+layout.ts` (pasa de T01 a T03: con `csr = false` y sin rutas CSR, Kit no genera el manifiesto que exige `deploy-http.test.mjs`), `apps/web/src/routes/admin/+layout.ts`, `apps/web/src/routes/admin/+layout.svelte`, `apps/web/src/routes/admin/(session)/+layout.server.ts`, `apps/web/src/routes/admin/(session)/(panel)/(gated)/+layout.server.ts`, `apps/web/src/routes/admin/login/**` (provisional), `apps/web/src/routes/admin/(session)/cuenta/contrasena/**` (provisional), `apps/web/src/routes/admin/(session)/(panel)/cuenta/**` (provisional), `apps/web/src/routes/admin/(session)/(panel)/(gated)/+page.svelte` (provisional), `packages/shared/src/ui-text/common.ts`, `packages/shared/src/ui-text/errors.ts`, `packages/shared/src/ui-text/auth.ts`.
- **Entregable:**
  - `createApi`, `call`, `fieldErrors`, `missingRequirements` y el cliente de Better Auth (plan §Cliente).
  - `nextStep()` y los layouts de guardia; `redirectTo` seguro; relectura de sesión.
  - Widget Turnstile (carga única, token por operación, reinicio, estado de error y de red) y toaster con los tokens.
  - CSP por superficie y cabeceras (plan §CSP), conservando `noindex` y la delegación actual.
  - Secciones de `/dev/ui` de Turnstile y toasts.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** `/dev/ui#t03` (toasts y Turnstile en carga, listo y error).
- **Verificación:** `pnpm --filter @fo/web test -- api-client session csp` · `pnpm --filter @fo/web test:e2e t03` (anónimo, editor, admin, admin sin 2FA, temporal, bloqueado, sesión vencida) · `pnpm test:deploy` · VB.
- **Riesgos:** `event.fetch` interno y cookies; CSP con HMR en dev; no romper `deploy-http.test.mjs`.

### T04 — Catálogo vivo `/dev/ui` y componentes base del panel
- **Objetivo:** la referencia visual común que suple las maquetas.
- **Rama:** `feat/004-t04-dev-ui` · **Tanda:** 2 · **Tamaño:** M · **Puerto:** 5204 (`preview` 5404)
- **Depende de:** T01, T02
- **Inventario:** C-13
- **Criterios:** CA-31, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/dev/ui/+page.svelte`, `apps/web/src/routes/dev/ui/+page.ts`, `apps/web/src/routes/dev/ui/+layout.ts`, `apps/web/src/routes/dev/ui/sections/_*.svelte`, `apps/web/src/lib/components/admin/base/**`, `packages/shared/src/ui-text/devui.ts`, `packages/shared/src/ui-text/common.ts` y `apps/web/e2e/fixtures/shots.ts` (ampliado 2026-11-30: textos de los componentes base y captura solo de la ventana; ninguna tarea activa los toca).
- **Entregable:**
  - Página con tokens, tipografía, botones, campos y sus estados, badges Borrador/Publicada/Archivada (femenino y masculino), diálogos base, tabla vacía, hoja móvil, esqueletos, aviso de error con «Reintentar» y estado vacío.
  - `import.meta.glob` de `sections/t*.svelte`; 404 fuera de desarrollo.
  - Verificación de teclado e hidratación pendiente del spike T23.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** `/dev/ui` completo (375 y 1280), diálogo abierto, hoja abierta, foco visible sobre claro y oscuro, reduced motion.
- **Verificación:** VB con `t04`/`T04`.
- **Riesgos:** Que el código de `/dev/ui` no llegue a producción.

### T05 — Shell del panel
- **Objetivo:** el marco de todas las pantallas del panel.
- **Rama:** `feat/004-t05-admin-shell` · **Tanda:** 3 · **Tamaño:** M · **Puerto:** 5205 (`preview` 5405)
- **Depende de:** T03, T04
- **Inventario:** C-24
- **Criterios:** CA-32, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/admin/(session)/(panel)/+layout.svelte`, `apps/web/src/routes/admin/(session)/(panel)/+layout.ts`, `apps/web/src/routes/admin/(session)/(panel)/(gated)/(solo-admin)/+layout.svelte`, `apps/web/src/routes/admin/(session)/(panel)/(gated)/(solo-admin)/+layout.ts`, `apps/web/src/routes/admin/+error.svelte`, `apps/web/src/routes/admin/(session)/(panel)/(gated)/notas/**` (provisional), `apps/web/src/routes/admin/(session)/(panel)/(gated)/galeria/**` (provisional), `apps/web/src/routes/admin/(session)/(panel)/(gated)/medios/**` (provisional), `apps/web/src/routes/admin/(session)/(panel)/(gated)/(solo-admin)/{redes,sitio,usuarios,bitacora}/**` (provisional), `apps/web/src/routes/admin/(session)/(sin-marco)/**` (provisional), `apps/web/src/lib/components/admin/shell/**`, `packages/shared/src/ui-text/shell.ts`.
- **Entregable:**
  - Barra lateral, hoja móvil, encabezado de pantalla (título, descripción, acción principal; fija abajo en móvil), migas, «Saltar al contenido», menú de cuenta con «Cerrar sesión».
  - Navegación completa por rol en `nav.ts` (editor y admin) y versión deshabilitada por gate con aviso.
  - «Sin permiso», error y 404 del panel; páginas provisionales tipadas.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** shell editor, shell admin, menú móvil abierto, gate 2FA, sin permiso, error.
- **Verificación:** VB con `t05`/`T05`.
- **Riesgos:** Foco y scroll al abrir la hoja; `aria-current`; barra fija inferior y teclado del móvil.

### T06 — Shell público, SEO, 404 y error
- **Objetivo:** el marco editorial del sitio, sin JavaScript de cliente.
- **Rama:** `feat/004-t06-public-shell` · **Tanda:** 3 · **Tamaño:** L · **Puerto:** 5206 (`preview` 5406)
- **Depende de:** T03, T04
- **Inventario:** S-07, S-08, C-12, C-26, C-28
- **Criterios:** CA-22, CA-23, CA-33, CA-49, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/+error.svelte`, `apps/web/src/routes/+page.svelte` (se borra), `apps/web/src/routes/(public)/+layout.server.ts`, `apps/web/src/routes/(public)/+layout.svelte`, `apps/web/src/routes/(public)/**` (provisional), `apps/web/src/lib/server/public-reader.ts`, `apps/web/src/lib/components/public/layout/**`, `apps/web/src/lib/components/public/seo/**`, `apps/web/src/lib/components/public/media/**`, `apps/web/src/lib/components/public/pagination/**`, `apps/web/src/lib/components/public/cards/**`, `packages/shared/src/ui-text/public.ts`, `scripts/dev-headers.test.mjs`.
- **Entregable:**
  - `getReader(event)` (plan §Datos).
  - Encabezado (doble regla, menú móvil con `<details>`), pie `primary-deep`, logotipo compuesto (S-49), «Saltar al contenido».
  - Helpers de metadatos, OG, Twitter Card, canonical y JSON-LD (S-27, S-28, S-34) con pruebas; escape seguro del JSON-LD.
  - Imagen responsiva, paginación pública, `card-news` y `card-album`.
  - 404 y error, con versión mínima si falla la BD.
  - `dev-headers.test.mjs` usa una ruta HTML que no depende de D1.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** encabezado y pie, menú móvil abierto, 404, 404 mínimo, error 5xx, tarjetas en `/dev/ui#t06`.
- **Verificación:** VB con `t06`/`T06`.
- **Riesgos:** CPU del SSR; `csr = false` en páginas de error; `noindex` intacto.

### T07 — Contenido publicado y fachada de embeds
- **Objetivo:** la vista de lectura que comparten el sitio, la vista previa y el editor.
- **Rama:** `feat/004-t07-content-view` · **Tanda:** 3 · **Tamaño:** M · **Puerto:** 5207 (`preview` 5407)
- **Depende de:** T03, T04
- **Inventario:** C-27
- **Criterios:** CA-34, CA-56, CA-57
- **Alcance:** `apps/web/src/lib/content/**`, `packages/shared/src/ui-text/content.ts`.
- **Entregable:**
  - Estilos de lectura para el HTML de `render.ts` (títulos, listas, citas, figuras, separador, enlaces) a 680px.
  - `ArticleView` (kicker, título, fecha, portada, cuerpo) con props de `PublicPost` y de `PostDetail` adaptado.
  - Acción `embedFacade` sin dependencias: 5 plataformas, iframe o widget de X solo tras el clic, foco y enlace «Abrir en …»; sin JS, solo el enlace.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** nota completa (todos los nodos), las 5 fachadas antes y después del clic, sin JS.
- **Verificación:** VB con `t07`/`T07`.
- **Riesgos:** Script de X bajo CSP; proporción y CLS al activar; nada de Zod en este código.

### T08 — Tabla con filtros y paginación
- **Objetivo:** listados consistentes y compartibles por URL.
- **Rama:** `feat/004-t08-data-table` · **Tanda:** 4 · **Tamaño:** M · **Puerto:** 5208 (`preview` 5408)
- **Depende de:** T05
- **Inventario:** C-11
- **Criterios:** CA-35, CA-56, CA-57
- **Alcance:** `apps/web/src/lib/components/admin/data-table/**`, `packages/shared/src/ui-text/data-table.ts`.
- **Entregable:**
  - Tabla genérica con columnas, búsqueda con retardo, filtros, orden de la API, paginación `page`/`pageSize` ≤ 50 en la URL, «Mostrando 1–20 de 134», vacío con y sin filtros, esqueleto y error.
  - Tarjetas y «Filtros (n)» en hoja en móvil; menú «⋯» por fila.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** con datos, carga, vacío, vacío con filtros, error, móvil con filtros abiertos.
- **Verificación:** VB con `t08`/`T08`.
- **Riesgos:** Atrás/adelante del navegador; anunciar resultados con `aria-live`.

### T09 — Diálogos, protección de cambios y sesión expirada
- **Objetivo:** que nadie pierda trabajo ni borre por error.
- **Rama:** `feat/004-t09-dialogs` · **Tanda:** 4 · **Tamaño:** M · **Puerto:** 5209 (`preview` 5409)
- **Depende de:** T05
- **Inventario:** C-09, C-10, C-16, C-17, C-18, A-07
- **Criterios:** CA-36, CA-56, CA-57
- **Alcance:** `apps/web/src/lib/components/admin/dialogs/**`, `apps/web/src/lib/drafts/**`, `packages/shared/src/ui-text/dialogs.ts`.
- **Entregable:**
  - Confirmación simple; destructiva con nombre exacto; conflicto (Recargar / Copiar mis cambios); sesión expirada (plan §Sesión).
  - `unsavedGuard` (`beforeunload` + `beforeNavigate`) y barra «Tienes cambios sin guardar».
  - `drafts`: respaldo en `localStorage` por clave y usuario, con caducidad, cuota llena y «Recuperar la versión local».
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** cada diálogo (375 y 1280), destructivo activo e inactivo, sesión expirada, barra de cambios.
- **Verificación:** VB con `t09`/`T09`.
- **Riesgos:** Foco atrapado y devuelto; respaldo sin datos personales; pestañas simultáneas.

### T10 — Compresión y subida de imágenes
- **Objetivo:** subir fotos desde el celular con mala señal.
- **Rama:** `feat/004-t10-uploader` · **Tanda:** 3 · **Tamaño:** M · **Puerto:** 5210 (`preview` 5410)
- **Depende de:** T03, T04
- **Inventario:** C-03
- **Criterios:** CA-37, CA-56, CA-57
- **Alcance:** `apps/web/src/lib/components/admin/media/**`, `packages/shared/src/ui-text/upload.ts`.
- **Entregable:**
  - Compresión con `createImageBitmap` y canvas, WebP o JPEG, 1920px y 400px, orientación y sin EXIF (S-52).
  - Cola de 3 con `XMLHttpRequest` (S-51), progreso, cancelar, reintentar y error por archivo; arrastrar y soltar, cámara (`accept`).
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** en cola, comprimiendo, subiendo, listo, error 413, 415 y de red.
- **Verificación:** VB con `t10`/`T10`.
- **Riesgos:** Memoria con fotos de 12 MP; pruebas con imágenes generadas y EXIF real.

### T11 — Selector de imagen, texto alternativo y contenido por actualizar
- **Objetivo:** elegir una imagen y describirla sin salir de la tarea.
- **Rama:** `feat/004-t11-media-picker` · **Tanda:** 5 · **Tamaño:** M · **Puerto:** 5211 (`preview` 5411)
- **Depende de:** T09, T10
- **Inventario:** C-01, C-02, C-04, C-05
- **Criterios:** CA-38, CA-56, CA-57
- **Alcance:** `apps/web/src/lib/components/admin/media-picker/**`, `packages/shared/src/ui-text/media.ts`.
- **Entregable:**
  - Diálogo con «Biblioteca» y «Subir nueva», búsqueda y paginación, una o varias, excluidas; pantalla completa en móvil.
  - Edición de alt (≤ 1000) y crédito (≤ 500 o `null`) con `EDIT_CONFLICT`; alt obligatorio al elegir portada.
  - Aviso `staleContent` con «Actualizar notas», «Actualizar textos del sitio» (admin) y `skipped`.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** biblioteca, vacío, búsqueda vacía, subir, múltiple, edición de alt, aviso editor y admin.
- **Verificación:** VB con `t11`/`T11`.
- **Riesgos:** Foco en rejilla; `mediaIds` ya presentes; re-render parcial.

### T12 — Editor de contenido Tiptap
- **Objetivo:** escribir con la lista cerrada y ver cómo quedará.
- **Rama:** `feat/004-t12-editor` · **Tanda:** 6 · **Tamaño:** L · **Puerto:** 5212 (`preview` 5412)
- **Depende de:** T07, T11
- **Inventario:** C-06, C-07, C-08
- **Criterios:** CA-39, CA-56, CA-57
- **Alcance:** `apps/web/src/lib/components/admin/editor/**`, `packages/shared/src/ui-text/editor.ts`.
- **Entregable:**
  - Editor de `@tiptap/core` sin HTML de salida, con la lista exacta de nodos y marcas; nodos `image` (resuelve `mediaId` por API, pie) y `embed` (fachada T07 y «Probar»).
  - Barra fija accesible (H2, H3, negrita, cursiva, subrayado, enlace, listas, cita, separador, imagen, insertar publicación, deshacer y rehacer); móvil sobre el teclado.
  - Limpieza al pegar (Word, WhatsApp, web); diálogos de enlace (`linkHrefSchema`) y embed (`embedUrlSchema`); límites de `contentDocumentSchema` con aviso.
  - Carga diferida del módulo.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** vacío, documento completo, barra móvil, diálogo de enlace con error, embed inválido, imagen con pie, imagen que ya no existe.
- **Verificación:** VB con `t12`/`T12`.
- **Riesgos:** Ida y vuelta del JSON; `injectCSS: false` y CSP; IME y autocorrector en móvil; tamaño del chunk.

### T13 — Lista reordenable accesible
- **Objetivo:** ordenar con ratón, dedo o teclado.
- **Rama:** `feat/004-t13-reorder` · **Tanda:** 3 · **Tamaño:** S · **Puerto:** 5213 (`preview` 5413)
- **Depende de:** T04
- **Inventario:** C-20
- **Criterios:** CA-40, CA-56, CA-57
- **Alcance:** `apps/web/src/lib/components/admin/reorder/**`, `packages/shared/src/ui-text/reorder.ts`.
- **Entregable:**
  - Lista y rejilla con `svelte-dnd-action`, asa, pulsación larga, «Mover antes» y «Mover después», anuncio `aria-live`, devolución del orden completo y deshacer si falla.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** lista, rejilla, elemento levantado, botones en móvil.
- **Verificación:** VB con `t13`/`T13`.
- **Riesgos:** Scroll durante el arrastre; foco tras mover; reduced motion.

### T14 — Estado editorial: transiciones, requisitos y dirección
- **Objetivo:** las reglas de publicación en un solo lugar.
- **Rama:** `feat/004-t14-editorial` · **Tanda:** 5 · **Tamaño:** M · **Puerto:** 5214 (`preview` 5414)
- **Depende de:** T09
- **Inventario:** C-14, C-15, C-19
- **Criterios:** CA-41, CA-56, CA-57
- **Alcance:** `apps/web/src/lib/components/admin/editorial/**`, `packages/shared/src/ui-text/editorial.ts`.
- **Entregable:**
  - Barra de transiciones por estado para notas y álbumes (confirmaciones de T09, `INVALID_TRANSITION`).
  - Panel «Antes de publicar» con `missing[]` enlazado al campo o a la imagen.
  - Campo slug con prefijo, «Generar del título», regex, `SLUG_TAKEN` y ayudas distintas para nota y álbum.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** los 3 estados para nota y álbum, requisitos con cada campo, slug con error.
- **Verificación:** VB con `t14`/`T14`.
- **Riesgos:** Género de los textos (Publicada/Publicado); doble clic.

### T15 — P-01 Inicio de sesión y desafío 2FA
- **Objetivo:** entrar al panel con correo, contraseña, Turnstile y segundo factor.
- **Rama:** `feat/004-t15-login` · **Tanda:** 3 · **Tamaño:** M · **Puerto:** 5215 (`preview` 5415)
- **Depende de:** T03, T04
- **Inventario:** P-01, A-01, A-02, A-03, A-06
- **Criterios:** CA-1, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/admin/login/**`, `apps/web/src/lib/components/admin/login-form/**`, `packages/shared/src/ui-text/login.ts`.
- **Entregable:**
  - Pantalla de login, desafío TOTP, código de respaldo y cuenta bloqueada en la misma ruta; `redirectTo`.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** inicial, cargando, credenciales inválidas, Turnstile fallido, 429 con cuenta atrás, TOTP, código inválido, respaldo, desafío vencido, bloqueada.
- **Verificación:** VB con `t15`/`T15`.
- **Riesgos:** Reinicio de Turnstile; gestores de contraseñas; no revelar qué campo falló.

### T16 — P-15 Cambio obligatorio de contraseña
- **Objetivo:** sustituir la contraseña temporal.
- **Rama:** `feat/004-t16-forced-password` · **Tanda:** 3 · **Tamaño:** S · **Puerto:** 5216 (`preview` 5416)
- **Depende de:** T03, T04
- **Inventario:** P-15, A-08
- **Criterios:** CA-2, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/admin/(session)/cuenta/contrasena/**`, `apps/web/src/lib/components/admin/password-form/**`, `packages/shared/src/ui-text/password.ts`.
- **Entregable:**
  - Pantalla mínima y `PasswordForm` reutilizable (lo usa T17): actual, nueva con medidor, confirmación y Turnstile.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** inicial, errores de campo, contraseña actual incorrecta, éxito.
- **Verificación:** VB con `t16`/`T16`.
- **Riesgos:** Orden de gates (S-23); Turnstile de un solo uso.

### T17 — P-14 Mi cuenta y alta de 2FA
- **Objetivo:** gestionar la propia cuenta y activar 2FA sin ayuda.
- **Rama:** `feat/004-t17-account` · **Tanda:** 5 · **Tamaño:** L · **Puerto:** 5217 (`preview` 5417)
- **Depende de:** T05, T09, T16
- **Inventario:** P-14, A-04, A-05, A-09
- **Criterios:** CA-3, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/admin/(session)/(panel)/cuenta/**`, `apps/web/src/lib/components/admin/two-factor/**`, `packages/shared/src/ui-text/account.ts`, `apps/web/scripts/seed-demo.ts` (solo añadir la cuenta `editor-2fa` para el alta real de CA-3; ajuste del coordinador 2026-12-02).
- **Entregable:**
  - Secciones de datos, contraseña, 2FA y sesiones; flujo A-04 completo; estado forzado A-05; A-09.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** editor sin 2FA, admin forzado, QR, verificación con error, códigos de respaldo, desactivar, cerrar otras sesiones.
- **Verificación:** VB con `t17`/`T17`.
- **Riesgos:** Secreto y códigos nunca en logs, URL ni almacenamiento; imprimir solo los códigos.

### T18 — P-02 Inicio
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

### T19 — P-03 Listado de notas
- **Objetivo:** encontrar una nota y cambiar su estado.
- **Rama:** `feat/004-t19-posts-list` · **Tanda:** 6 · **Tamaño:** M · **Puerto:** 5219 (`preview` 5419)
- **Depende de:** T08, T14
- **Inventario:** P-03
- **Criterios:** CA-5, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/admin/(session)/(panel)/(gated)/notas/+page.*`, `apps/web/src/lib/components/admin/posts-list/**`, `packages/shared/src/ui-text/posts-list.ts`.
- **Entregable:**
  - Pantalla con C-11, C-14 y C-15, filtros en URL y acciones por rol.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** con datos (editor y admin), carga, vacío, vacío con filtros, error, menú «⋯», archivar, eliminar, requisitos.
- **Verificación:** VB con `t19`/`T19`.
- **Riesgos:** `category` es ID, no slug; recargar tras `INVALID_TRANSITION`.

### T20 — P-04 Editor de nota
- **Objetivo:** redactar, ilustrar y publicar una nota desde cualquier dispositivo.
- **Rama:** `feat/004-t20-post-editor` · **Tanda:** 7 · **Tamaño:** L · **Puerto:** 5220 (`preview` 5420)
- **Depende de:** T09, T11, T12, T14
- **Inventario:** P-04
- **Criterios:** CA-6, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/admin/(session)/(panel)/(gated)/notas/nueva/**`, `apps/web/src/routes/admin/(session)/(panel)/(gated)/notas/[id]/**`, `apps/web/src/lib/components/admin/post-editor/**`, `packages/shared/src/ui-text/post-editor.ts`.
- **Entregable:**
  - Crear y editar; dos zonas en escritorio, «Detalles» en hoja en móvil; guardado, transiciones, conflicto, respaldo y requisitos.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** nueva, borrador, publicada, archivada, guardando, cambios sin guardar, conflicto, requisitos, recuperar respaldo, sesión expirada, error de carga, móvil con detalles.
- **Verificación:** VB con `t20`/`T20`.
- **Riesgos:** `updatedAt` tras cada respuesta; publicar = guardar y después transición; `publishedAt` local ↔ UTC.

### T21 — P-05 Vista previa de nota
- **Objetivo:** ver la nota como la verá el público.
- **Rama:** `feat/004-t21-preview` · **Tanda:** 4 · **Tamaño:** S · **Puerto:** 5221 (`preview` 5421)
- **Depende de:** T05, T06, T07
- **Inventario:** P-05
- **Criterios:** CA-7, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/admin/(session)/(sin-marco)/**`, `packages/shared/src/ui-text/preview.ts`.
- **Entregable:**
  - Ruta fuera del shell, gate propio, encabezado y pie públicos por servicio (S-26), `ArticleView`, franja de estado.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** borrador, publicada, archivada, sin contenido, error.
- **Verificación:** VB con `t21`/`T21`.
- **Riesgos:** Única importación de servicios desde el panel; no filtrar datos privados.

### T22 — P-06 Listado de álbumes
- **Objetivo:** encontrar o crear un álbum.
- **Rama:** `feat/004-t22-albums-list` · **Tanda:** 6 · **Tamaño:** M · **Puerto:** 5222 (`preview` 5422)
- **Depende de:** T08, T14
- **Inventario:** P-06
- **Criterios:** CA-8, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/admin/(session)/(panel)/(gated)/galeria/+page.*`, `apps/web/src/lib/components/admin/albums-list/**`, `packages/shared/src/ui-text/albums-list.ts`.
- **Entregable:**
  - Rejilla con filtros en URL, diálogo «Nuevo álbum», transiciones y eliminar.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** con datos, carga, vacío, vacío con filtros, error, nuevo álbum, archivar, eliminar.
- **Verificación:** VB con `t22`/`T22`.
- **Riesgos:** No enviar `coverMediaId` al crear.

### T23 — P-07 Editor de álbum
- **Objetivo:** armar y publicar un álbum desde un evento.
- **Rama:** `feat/004-t23-album-editor` · **Tanda:** 6 · **Tamaño:** L · **Puerto:** 5223 (`preview` 5423)
- **Depende de:** T11, T13, T14
- **Inventario:** P-07
- **Criterios:** CA-9, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/admin/(session)/(panel)/(gated)/galeria/[id]/**`, `apps/web/src/lib/components/admin/album-editor/**`, `packages/shared/src/ui-text/album-editor.ts`.
- **Entregable:**
  - Datos con `updatedAt`, subida por lotes y alta en el álbum, biblioteca múltiple, rejilla reordenable, pies, portada, quitar (S-37).
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** con fotos, vacío, subiendo, error por foto, reordenando, edición de alt, requisitos, quitar la última (deshabilitado), conflicto, móvil.
- **Verificación:** VB con `t23`/`T23`.
- **Riesgos:** Carreras entre operaciones de fotos (`EDIT_CONFLICT`); orden con **todos** los IDs; 24+ fotos.
- **Contrato (coordinador, 2026-12-03):** al cargar `/admin/galeria/[id]`, llama a `takePublishMissing(id)` de `admin/posts-list/publish-handoff.ts` (T19). T22 guarda ahí los `PUBLISH_REQUIREMENTS` (`photos`, `altText`) antes de navegar; si hay faltantes, se muestra el panel de requisitos de T14.

### T24 — P-08 Biblioteca de medios
- **Objetivo:** buscar, describir y limpiar imágenes.
- **Rama:** `feat/004-t24-media-library` · **Tanda:** 6 · **Tamaño:** M · **Puerto:** 5224 (`preview` 5424)
- **Depende de:** T08, T11
- **Inventario:** P-08
- **Criterios:** CA-10, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/admin/(session)/(panel)/(gated)/medios/**`, `apps/web/src/lib/components/admin/media-library/**`, `packages/shared/src/ui-text/media-library.ts`.
- **Entregable:**
  - Rejilla con búsqueda, detalle con usos y enlaces, copiar URL, subir y eliminar (admin, sin usos).
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** con datos, carga, vacío, búsqueda vacía, detalle, en uso, aviso editor y admin, eliminar, subida con 413 y 415.
- **Verificación:** VB con `t24`/`T24`.
- **Riesgos:** Usos `settings_*` sin enlace para el editor.
- **Contrato de enlace (coordinador, 2026-12-03):** `/admin/medios?media={id}` abre el detalle de ese medio. Si no existe, muestra el aviso de 404 y deja la rejilla usable. Lo usa «Ver elemento» de T28.

### T25 — P-09 Redes sociales
- **Objetivo:** mantener la lista de redes.
- **Rama:** `feat/004-t25-social` · **Tanda:** 5 · **Tamaño:** M · **Puerto:** 5225 (`preview` 5425)
- **Depende de:** T09, T13, T05
- **Inventario:** P-09
- **Criterios:** CA-11, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/admin/(session)/(panel)/(gated)/(solo-admin)/redes/**`, `apps/web/src/lib/components/admin/social/**`, `packages/shared/src/ui-text/social.ts`.
- **Entregable:**
  - Lista reordenable, diálogo crear/editar, visible, eliminar; S-38.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** con datos, carga, vacío, error, crear con errores, eliminar, sin permiso (editor).
- **Verificación:** VB con `t25`/`T25`.
- **Riesgos:** `label` y `handle` vacíos como `null`; más de 50.

### T26 — P-10 Datos del sitio y P-12 Categorías
- **Objetivo:** editar lo que se ve en todo el sitio.
- **Rama:** `feat/004-t26-site-settings` · **Tanda:** 7 · **Tamaño:** L · **Puerto:** 5226 (`preview` 5426)
- **Depende de:** T09, T11, T12
- **Inventario:** P-10, P-12
- **Criterios:** CA-12, CA-13, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/admin/(session)/(panel)/(gated)/(solo-admin)/sitio/**`, `apps/web/src/lib/components/admin/settings/**`, `apps/web/src/lib/components/admin/categories/**`, `packages/shared/src/ui-text/settings.ts`, `packages/shared/src/ui-text/categories.ts`.
- **Entregable:**
  - Seis pestañas (selector en móvil), un `PUT` completo con `updatedAt`, error → pestaña, respaldo local de los dos textos, categorías en línea.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** cada pestaña, error anidado, imagen inexistente, conflicto, cambios sin guardar, categoría editando, sin permiso.
- **Verificación:** VB con `t26`/`T26`.
- **Riesgos:** Vacíos como `null`; dos editores Tiptap diferidos; cambiar de pestaña no pierde datos.

### T27 — P-11 Usuarios
- **Objetivo:** gestionar cuentas sin dejar fuera a nadie.
- **Rama:** `feat/004-t27-users` · **Tanda:** 5 · **Tamaño:** M · **Puerto:** 5227 (`preview` 5427)
- **Depende de:** T08, T09
- **Inventario:** P-11
- **Criterios:** CA-14, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/admin/(session)/(panel)/(gated)/(solo-admin)/usuarios/**`, `apps/web/src/lib/components/admin/users/**`, `packages/shared/src/ui-text/users.ts`.
- **Entregable:**
  - Listado con filtros e insignias; crear, rol, bloquear, desbloquear y restablecer; generador de contraseña con `crypto`.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** con datos, carga, vacío con filtros, error, crear, correo repetido, contraseña visible, rol sin 2FA, bloquear, último admin, sin permiso.
- **Verificación:** VB con `t27`/`T27`.
- **Riesgos:** La contraseña temporal no se guarda ni se registra; fila propia.

### T28 — P-13 Bitácora
- **Objetivo:** saber quién hizo qué y cuándo.
- **Rama:** `feat/004-t28-audit` · **Tanda:** 5 · **Tamaño:** M · **Puerto:** 5228 (`preview` 5428)
- **Depende de:** T08
- **Inventario:** P-13
- **Criterios:** CA-15, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/admin/(session)/(panel)/(gated)/(solo-admin)/bitacora/**`, `apps/web/src/lib/components/admin/audit/**`, `packages/shared/src/ui-text/audit.ts`.
- **Entregable:**
  - Filtros (usuario, acción, entidad, fechas), detalle de `metadata` traducido, enlaces y filtros rápidos.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** con datos, carga, vacío, error, rango invertido, detalle, móvil con filtros, sin permiso.
- **Verificación:** VB con `t28`/`T28`.
- **Riesgos:** Zona horaria y `.000Z`; entidades borradas.

### T29 — S-01 Landing
- **Objetivo:** qué es el movimiento y lo más reciente, en un vistazo.
- **Rama:** `feat/004-t29-home` · **Tanda:** 4 · **Tamaño:** M · **Puerto:** 5229 (`preview` 5429)
- **Depende de:** T06, T07
- **Inventario:** S-01
- **Criterios:** CA-16, CA-47, CA-48, CA-50, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/(public)/+page.*`, `apps/web/src/lib/components/public/home/**`, `packages/shared/src/ui-text/public-home.ts`; ampliación 23:05: `apps/web/src/lib/content/content-body.svelte` (nuevo) y `apps/web/src/lib/content/article-view.svelte` (`dispatch/T29-implementer-ampliacion.md`).
- **Entregable:**
  - Hero, destacada, recientes (S-32), quiénes somos, álbumes, redes y contacto; JSON-LD.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** completa, sin destacada, 5 recientes, vacía (solo hero), sin imagen de hero, error.
- **Verificación:** VB con `t29`/`T29`.
- **Riesgos:** LCP del hero; un solo `display` por pantalla; CTA interno o externo.

### T30 — S-02 Listado de notas
- **Objetivo:** explorar notas por fecha o categoría.
- **Rama:** `feat/004-t30-public-posts` · **Tanda:** 4 · **Tamaño:** M · **Puerto:** 5230 (`preview` 5430)
- **Depende de:** T06, TA1
- **Inventario:** S-02
- **Criterios:** CA-17, CA-50, CA-51, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/(public)/notas/+page.*`, `apps/web/src/lib/components/public/posts/**`, `packages/shared/src/ui-text/public-posts.ts`.
- **Entregable:**
  - Chips, rejilla, paginación, vacíos y 404 (S-29).
- **Skills:** Taste Skill e Impeccable · Emil Kowalski solo si la tarea agrega interacción o movimiento. Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** página 1, página 2, por categoría, vacío, categoría vacía.
- **Verificación:** VB con `t30`/`T30`.
- **Riesgos:** Canonical y `rel` de paginación; estado HTTP real.

### T31 — S-03 Detalle de nota
- **Objetivo:** leer y compartir una nota.
- **Rama:** `feat/004-t31-public-post` · **Tanda:** 4 · **Tamaño:** M · **Puerto:** 5231 (`preview` 5431)
- **Depende de:** T06, T07
- **Inventario:** S-03
- **Criterios:** CA-18, CA-48, CA-49, CA-50, CA-51, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/(public)/notas/[slug]/**`, `apps/web/src/lib/components/public/post/**`, `packages/shared/src/ui-text/public-post.ts`; ampliación 2026-12-04 12:30: `apps/web/src/lib/content/article-view.svelte` (categoría enlazada y portada con `responsive-image`; `dispatch/T31-implementer-ampliacion.md`).
- **Entregable:**
  - Lectura, compartir, relacionadas, fachadas, OG y JSON-LD `NewsArticle`, 301 y 404.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** nota completa, sin portada, título largo, embeds, compartir en móvil, copiado, sin relacionadas, 404.
- **Verificación:** VB con `t31`/`T31`.
- **Riesgos:** Presupuesto de JS; `</script>` en el JSON-LD; `navigator.share`.
- **Ampliación 2026-12-04 13:55 (usuario, ADR-0037):** S-03 con `csr = false` y módulo de mejora propio en `apps/web/src/lib/enhance/**` (compartir y fachadas con `embedFacade`); `apps/web/scripts/budget-utils.mjs` solo si el verificador no cuenta el módulo. Encargo `dispatch/T31-implementer-isla.md`.

### T32 — S-04 Listado de álbumes
- **Objetivo:** ver los álbumes publicados.
- **Rama:** `feat/004-t32-public-albums` · **Tanda:** 4 · **Tamaño:** S · **Puerto:** 5232 (`preview` 5432)
- **Depende de:** T06
- **Inventario:** S-04
- **Criterios:** CA-19, CA-50, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/(public)/galeria/+page.*`, `apps/web/src/lib/components/public/albums/**`, `packages/shared/src/ui-text/public-albums.ts`.
- **Entregable:**
  - Rejilla, fecha y lugar, paginación, vacío y 404.
- **Skills:** Taste Skill e Impeccable · Emil Kowalski solo si la tarea agrega interacción o movimiento. Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** con datos, página 2, vacío.
- **Verificación:** VB con `t32`/`T32`.
- **Riesgos:** `eventDate` nulo y zona horaria.

### T33 — S-05 Álbum con visor
- **Objetivo:** ver las fotos de un evento a pantalla completa.
- **Rama:** `feat/004-t33-lightbox` · **Tanda:** 4 · **Tamaño:** M · **Puerto:** 5233 (`preview` 5433)
- **Depende de:** T06
- **Inventario:** S-05
- **Criterios:** CA-20, CA-48, CA-49, CA-50, CA-51, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/(public)/galeria/[slug]/**`, `apps/web/src/lib/components/public/lightbox/**`, `packages/shared/src/ui-text/public-album.ts`; ampliación 2026-12-04 12:30: `apps/web/src/lib/media.ts`, `apps/web/src/lib/media.test.ts` (sin Zod en el cliente público) y, solo si hace falta, `scripts/frontend/bundle-budget.mjs`; segunda ampliación 12:33: `apps/web/src/hooks.client.ts`, `apps/web/src/lib/zod-jitless.ts` (nuevo), `apps/web/src/routes/admin/+layout.ts` y `apps/web/src/routes/dev/ui/+layout.ts` (Zod `jitless` solo donde se usa) (`dispatch/T33-implementer-ampliacion.md`).
- **Entregable:**
  - Rejilla, visor con teclado, gestos, foco, contador, pie y crédito; sin Bits UI si rompe el presupuesto.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** rejilla, visor abierto (375 y 1280), sin pie, álbum de 1 foto, álbum vacío, 404.
- **Verificación:** VB con `t33`/`T33`.
- **Riesgos:** Gestos 1:1 e interrumpibles; foco doble sobre `ink`; `aria-modal` con `<dialog>`.

### T34 — S-06 Aviso de privacidad
- **Objetivo:** leer el aviso legal.
- **Rama:** `feat/004-t34-privacy` · **Tanda:** 4 · **Tamaño:** S · **Puerto:** 5234 (`preview` 5434)
- **Depende de:** T06, T07, T29 (usa `content-body.svelte`, decisión 23:05)
- **Inventario:** S-06
- **Criterios:** CA-21, CA-50, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/(public)/aviso-de-privacidad/**`, `packages/shared/src/ui-text/public-privacy.ts`.
- **Entregable:**
  - Lectura a 680px, fecha y vacío.
- **Skills:** Taste Skill e Impeccable · Emil Kowalski solo si la tarea agrega interacción o movimiento. Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** con texto, vacío.
- **Verificación:** VB con `t34`/`T34`.
- **Riesgos:** Fecha de toda la fila (discrepancia).

### T35 — S-09, S-10 y S-11: sitemap, robots y RSS
- **Objetivo:** que buscadores, agregadores y vistas previas reciban lo correcto.
- **Rama:** `feat/004-t35-feeds` · **Tanda:** 4 · **Tamaño:** S · **Puerto:** 5235 (`preview` 5435)
- **Depende de:** T06
- **Inventario:** S-09, S-10, S-11
- **Criterios:** CA-24, CA-25, CA-26, CA-52
- **Alcance:** `apps/web/src/routes/(feeds)/**`, `apps/web/static/robots.txt`, `scripts/deploy-smoke.mjs`, `scripts/deploy-smoke.test.mjs`, `scripts/deploy-http.test.mjs`.
- **Entregable:**
  - Sitemap y RSS con escape XML, `Content-Type` y vacío válido.
  - `robots.txt` con S-33; `deploy-smoke` acepta exactamente esa política; pruebas actualizadas (casos que deben seguir fallando incluidos).
- **Skills:** no aplica (sin UI).
- **Evidencia:** no aplica (sin UI).
- **Verificación:** `pnpm --filter @fo/web test:e2e t35 && pnpm test:deploy && pnpm lint && pnpm typecheck` → verde.
- **Riesgos:** Es una regla de seguridad del despliegue: revisar que nada más quede abierto.

### T36 — Guía del panel
- **Objetivo:** que el equipo use el panel sin ayuda (PROYECTO §2.3).
- **Rama:** `feat/004-t36-admin-guide` · **Tanda:** 8 · **Tamaño:** M · **Puerto:** 5236 (`preview` 5436)
- **Depende de:** T15–T28
- **Criterios:** CA-55
- **Alcance:** `docs/guia-del-panel.md`, `docs/guia-del-panel/**`, `scripts/frontend/check-guide.mjs`.
- **Entregable:**
  - Guía de una página por tarea: entrar, 2FA, nota, embed, álbum, imágenes, redes, sitio, usuarios, bitácora y «qué hago si…». Capturas copiadas de la evidencia (JPEG).
  - `check-guide.mjs`: secciones obligatorias, imágenes existentes y sin términos vetados («slug», «media», «embed»).
- **Skills:** no aplica (sin UI).
- **Evidencia:** reutiliza la de las pantallas.
- **Verificación:** `node scripts/frontend/check-guide.mjs && pnpm exec prettier --check docs/guia-del-panel.md`.
- **Riesgos:** Capturas desactualizadas si hay `fix` posteriores: T37 las regenera.

### T37 — Endurecimiento del frontend
- **Objetivo:** demostrar que el MVP cumple §2.3 de punta a punta.
- **Rama:** `feat/004-t37-hardening` · **Tanda:** 9 · **Tamaño:** L · **Puerto:** 5237 (`preview` 5437)
- **Depende de:** todas las anteriores (T01–T36 y TA1)
- **Criterios:** CA-43, CA-44, CA-45, CA-46, CA-47, CA-48, CA-49, CA-50, CA-51, CA-52, CA-53, CA-54, CA-56, CA-57
- **Alcance:** `apps/web/e2e/critical/**`, `apps/web/e2e/t37-*`, `apps/web/e2e/shots/t37.shots.ts`, `docs/frontend/evidencia.md`, `specs/004-frontend-mvp/evidence/T37/**`.
- **Entregable:**
  - E2E críticos (§16.2), axe en todas las rutas y diálogos, teclado, reduced motion, SEO, estados HTTP, CSP e INP.
  - Lighthouse y presupuesto de JS; clon limpio con instalación, migración, seed, build y E2E.
  - Auditoría y crítica de Impeccable de **todas** las pantallas juntas (consistencia), Taste y Emil.
  - Índice de evidencia `docs/frontend/evidencia.md` y tabla CA → comando → resultado → hora.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** recorrido completo: cada pantalla en 375 y 1280.
- **Verificación:** `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` · `pnpm --filter @fo/web test:e2e` · `scripts/frontend/check-tokens.sh` · `scripts/frontend/lighthouse.sh` · `node scripts/frontend/bundle-budget.mjs` · `node scripts/frontend/check-guide.mjs` · `pnpm audit --prod --audit-level high` · `scripts/sdd/check.sh`.
- **Riesgos:** No corrige código de otras zonas: cada defecto se reporta y el coordinador abre una tarea `fix` (T38+) en la zona dueña.

---

### T38 — `fix` serial: `@fo/web lint`
- **Objetivo:** que la VB de todas las tareas pueda correr `pnpm --filter @fo/web lint`.
- **Origen:** defecto de T01 encontrado en T04 (2026-11-30): el script corre Prettier dentro de `apps/web` y no ve el `.prettierignore` de la raíz, así que revisa `src/worker-configuration.d.ts`, generado.
- **Rama:** `feat/004-t38-web-lint` · **Tamaño:** S · **Puerto:** no usa
- **Depende de:** T01
- **Criterios:** VB
- **Alcance:** `apps/web/package.json` (solo el script `lint`).
- **Skills:** no aplica (sin UI).
- **Verificación:** `pnpm --filter @fo/web lint && pnpm lint` → verde; una falta de formato introducida a propósito en `apps/web/src` se detecta (y se revierte); `git diff --stat` con un solo archivo además del checkpoint.

### T39 — `fix` serial: IP del cliente en el `fetch` del servidor
- **Objetivo:** que las lecturas de sesión hechas desde el servidor cuenten en el límite de peticiones de quien navega, no en un cubo compartido.
- **Origen:** defecto de T03, encontrado al integrar T16 (2026-12-02). `readSession(fetch)` en `admin/(session)/+layout.server.ts` y `admin/login/+page.server.ts` llama a `/api/auth/get-session` con el `fetch` de SvelteKit. Esa petición interna no lleva `cf-connecting-ip`, así que Better Auth no conoce la IP y usa un único cubo por ruta (100 cada 10 s, valor por defecto; avisa en el log). Con la suite en paralelo, el cubo se llena y la lectura falla con 429. El servidor responde entonces «Ocurrió un error» y fallan `t05-shell` (404, migas, gate de `editor-temporal`). En producción, todo el panel compartiría ese cubo.
- **Rama:** `feat/004-t39-client-ip` · **Tamaño:** S · **Puerto:** 5239
- **Depende de:** T03
- **Criterios:** VB
- **Alcance:** `apps/web/src/hooks.server.ts` (solo añadir `handleFetch`), una prueba (`scripts/dev-headers.test.mjs` o `apps/web/src/hooks.server.test.ts`) y el checkpoint.
- **Entregable:** `handleFetch` que, solo para peticiones al mismo origen bajo `/api/`, copia `cf-connecting-ip` de `event.request` a la petición interna, si existe y si la petición no lo trae ya. Nunca lo inventa ni lo toma de otra cabecera. No cambia la configuración de Better Auth ni amplía `ipAddressHeaders`.
- **Skills:** no aplica (sin UI).
- **Verificación:** prueba unitaria de `handleFetch`: copia la cabecera en el mismo origen bajo `/api/` y no la copia a otro origen ni fuera de `/api/`. Después, `pnpm --filter @fo/web test:e2e` con los workers por defecto, dos veces seguidas en verde y sin `No se pudo leer la sesión` en el log del servidor. Más `pnpm lint && pnpm typecheck && pnpm build`.

### T40 — `fix` serial: prueba de alineación de tarjetas (T06)
- **Objetivo:** que «tarjetas reservan imagen, conservan alt y permiten paginar» sea determinista.
- **Origen:** encontrado al integrar T16 (2026-12-02). En `chromium-mobile`, la prueba cambia el viewport a 1280 y mide en el acto los `h2` de dos tarjetas «Noticias». Falla 2 de cada 5 veces con una diferencia de 52,2 px (siempre la misma), y pasa en escritorio.
- **Rama:** `feat/004-t40-cards-test` · **Tamaño:** S · **Puerto:** 5240
- **Depende de:** T06
- **Criterios:** VB
- **Alcance:** `apps/web/e2e/t06-public.e2e.ts`. También `apps/web/src/lib/components/public/cards/**`, solo si la causa es de la UI (un salto de diseño al cargar la imagen o la fuente); en ese caso, dilo en el checkpoint con la prueba.
- **Skills:** no aplica, salvo que se toque la UI (entonces Taste e Impeccable, registro en `## Skills`).
- **Verificación:** `FO_TASK=T40 pnpm --filter @fo/web test:e2e t06-public --repeat-each=20` en verde en los dos proyectos. Si se toca la UI, las capturas de T06 se regeneran y se revisan (`scripts/frontend/screenshots.sh T06 --check`).

### T41 — `fix` serial: error anterior tras un 429 en Mi cuenta (T17)
- **Objetivo:** que un aviso de límite no conviva con el error del intento anterior.
- **Origen:** segunda revisión de T17 (2026-12-02). Tras un `INVALID_PASSWORD` o `INVALID_CODE`, un intento posterior que recibe 429 muestra la cuenta atrás (`role="status"`), pero conserva el error anterior y el campo sigue con `aria-invalid="true"` (`two-factor/enrollment.svelte:62`, `cuenta/+page.svelte:112`).
- **Rama:** `feat/004-t41-account-429` · **Tamaño:** S · **Puerto:** 5241
- **Depende de:** T17
- **Criterios:** VB
- **Alcance:** `apps/web/src/routes/admin/(session)/(panel)/cuenta/**`, `apps/web/src/lib/components/admin/two-factor/**`, `apps/web/e2e/t17-account.e2e.ts`.
- **Entregable:** limpiar el error del campo al iniciar cada intento (alta, verificación y desactivación). E2E con `page.route`: un error de contraseña seguido de un 429 deja solo la cuenta atrás y el campo sin `aria-invalid`.
- **Skills:** no aplica (sin cambio visual).
- **Verificación:** `FO_TASK=T41 pnpm --filter @fo/web test:e2e t17- --workers=2` en verde en los dos proyectos.

### T42 — `fix` serial: pruebas intermitentes de T18 y T13
- **Objetivo:** que las dos pruebas que fallan a veces en la suite integrada sean deterministas.
- **Origen:** suites de raíz del 2026-12-02 y 2026-12-03.
  - `t18-dashboard.e2e.ts:258` («metadatos largos caben a 375»): `route.fetch: Request context disposed`. El `page.route` sobre `/api/admin/posts**` sigue con una petición en vuelo (la de borradores) cuando la prueba cierra el contexto.
  - `t13-reorder.e2e.ts:60` («arrastrar con ratón», escritorio): tras `mouse.up` el elemento no llega al final; pasa 95/95 aislada y falla con carga alta.
- **Rama:** `feat/004-t42-flaky-tests` · **Tamaño:** S · **Puerto:** 5242
- **Depende de:** T13, T18
- **Criterios:** VB
- **Alcance:** `apps/web/e2e/t18-dashboard.e2e.ts`, `apps/web/e2e/t13-reorder.e2e.ts`. Solo pruebas. Si la causa de T13 resulta ser de la UI, se reporta y el coordinador decide.
- **Entregable:**
  - T18: esperar a las dos peticiones interceptadas antes de medir, y `page.unrouteAll({ behavior: 'ignoreErrors' })` antes de cerrar el contexto, en todas las pruebas con `route.fetch`.
  - T13: arrastrar por pasos (`steps`), esperar a que el destino se marque y a que termine el reordenamiento (no un tiempo fijo) antes de soltar y de comprobar.
- **Skills:** no aplica.
- **Verificación:** `FO_TASK=T42 pnpm --filter @fo/web test:e2e t18- t13- --repeat-each=10 --workers=4` en verde en los dos proyectos, con carga (corre a la vez `FO_TASK=T42 pnpm --filter @fo/web test:e2e t08- t11-`).

### T43 — `fix` serial: tarjetas móviles de la tabla (T08)
- **Objetivo:** una sola superficie por tarjeta en móvil.
- **Origen:** revisión de T19 (2026-12-03). En `data-table.svelte`, el contenedor `min-h-4xl rounded-md border border-rule` (~línea 199) envuelve también la lista móvil (`<ul class="grid gap-sm p-sm md:hidden">`, ~línea 259), cuyas tarjetas (`<li>`) ya tienen `rounded-md border border-rule p-md`. A 375 se ven dos bordes anidados (`evidence/T19/editor-375.jpg`). Afecta a todos los consumidores: T19, T22, T24, T27 y T28.
- **Rama:** `feat/004-t43-table-cards` · **Tamaño:** S · **Puerto:** 5243
- **Depende de:** T08
- **Criterios:** CA-35
- **Alcance:** `apps/web/src/lib/components/admin/data-table/**`, `apps/web/e2e/t08-table.e2e.ts`, `apps/web/e2e/shots/t08.shots.ts`, `specs/004-frontend-mvp/evidence/T08/**`.
- **Entregable:**
  - El borde del contenedor solo existe desde `md` (tabla). En móvil, las tarjetas quedan sueltas con su borde y separación.
  - Los estados de carga, vacío y error en móvil conservan una superficie clara, sin doble borde.
  - Las tarjetas alinean su contenido al inicio.
  - E2E a 375: ninguna tarjeta tiene un ancestro con borde dentro de la región de la tabla.
  - Paginación móvil (añadido tras la revisión de T28, 2026-12-03): a 375, «Siguiente» queda solo en una tercera línea (`data-table.svelte` ~línea 291; `evidence/T28/datos-375.jpg`). Ordénala en dos filas estables: rango y tamaño arriba; «Página n de m» con Anterior/Siguiente abajo, en la misma fila. E2E a 320 y 375 con los dos botones en la misma línea.
- **Skills:** Taste Skill e Impeccable (cambio visual), con registro en `## Skills`.
- **Verificación:** `FO_TASK=T43 pnpm --filter @fo/web test:e2e t08- --workers=2` y `scripts/frontend/screenshots.sh T08 --check`, con las capturas de T08 a 375 regeneradas y revisadas.

### T44 — `fix` serial: prueba intermitente del selector móvil (T04)
- **Objetivo:** que «los campos móviles no desbordan ni desplazan el selector» sea determinista.
- **Origen:** suite integrada del 2026-12-03 (T19, T12 y T28). `t04-catalog.e2e.ts:212`: tras `select.click()`, `y` cambia 0.3125 px (`toBeCloseTo(…, 1)` exige < 0.05). Con `--repeat-each=10` falla 2/20 en la rama integrada y 4/20 en el worktree de T42 (sin T12), siempre en las primeras corridas en frío. Es previo a T12, T19 y T28.
- **Rama:** `feat/004-t44-catalog-select-test` · **Tamaño:** S · **Puerto:** 5244
- **Depende de:** T04
- **Criterios:** VB
- **Alcance:** `apps/web/e2e/t04-catalog.e2e.ts`. Solo la prueba. Si la causa es un salto real de la UI (fuente, imagen o sección que monta después), se reporta y el coordinador decide.
- **Entregable:** antes de medir, esperar a que el diseño de `/dev/ui` sea estable (fuentes cargadas con `document.fonts.ready` y dos `requestAnimationFrame` sin cambio de posición). Comparar con tolerancia subpíxel explícita (< 1 px), que sigue detectando un desplazamiento real.
- **Skills:** no aplica.
- **Verificación:** `FO_TASK=T44 pnpm --filter @fo/web test:e2e t04-catalog --repeat-each=20 --workers=4` en verde en los dos proyectos.

### T45 — `fix` serial: diálogos a pantalla completa en móvil
- **Objetivo:** cumplir «los diálogos se abren a pantalla completa» en móvil (inventario P-08, P-09, P-11) sin cambiar los demás diálogos.
- **Origen:** revisión de T27 (hallazgo 2, 2026-12-03): a 375 px el diálogo de «Nueva cuenta» y las confirmaciones dejan márgenes y el contenido detrás. `ui/dialog` y los diálogos de T09 no tienen esa variante.
- **Rama:** `feat/004-t45-fullscreen-dialogs` · **Tamaño:** S · **Puerto:** 5245
- **Depende de:** T09, T27 (integrada)
- **Criterios:** VB
- **Alcance:** `apps/web/src/lib/components/ui/dialog/**`, `apps/web/src/lib/components/ui/alert-dialog/**`, `apps/web/src/lib/components/admin/dialogs/**`, `apps/web/src/routes/admin/(session)/(panel)/(gated)/(solo-admin)/usuarios/**` (solo activar la opción), `apps/web/e2e/t45-*.e2e.ts`, `apps/web/e2e/shots/t45.shots.ts`, `specs/004-frontend-mvp/evidence/T45/**`.
- **Entregable:** opción `fullscreen` (por defecto `false`) en el contenido de `dialog` y `alert-dialog`, y propagada por `confirm-dialog` y `destructive-dialog`: por debajo de `md` ocupa todo el viewport (`dvh`, sin radio ni márgenes, cuerpo con desplazamiento propio, pie fijo con los botones, respeta `safe-area`); desde `md` no cambia. Activarla en todos los diálogos de P-11. Los demás consumidores no cambian (P-08 y P-09 la activan en su tarea).
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski**.
- **Verificación:** E2E a 375 (el diálogo mide el viewport, foco atrapado, Escape cierra, sin desborde) y a 1280 (sin cambio); axe; capturas 375/1280; suite completa.

### T46 — `fix` serial: prueba de entrega de requisitos (T19) con el editor de T20
- **Objetivo:** que «publicación incompleta entrega requisitos al editor» pruebe la entrega completa ahora que existe el editor.
- **Origen:** suite integrada tras T20 (2026-12-03): `t19-posts.e2e.ts:197` espera `sessionStorage['fo:publish-missing:{id}']` en el editor, pero T20 la consume al cargar con `takePublishMissing` (contrato de T19), así que llega `null`. El comportamiento es el correcto; la prueba quedó vieja.
- **Rama:** `feat/004-t46-handoff-test` · **Tamaño:** S · **Puerto:** 5246
- **Depende de:** T19, T20
- **Criterios:** VB
- **Alcance:** `apps/web/e2e/t19-posts.e2e.ts`. Solo la prueba.
- **Entregable:** tras «Publicar» con `PUBLISH_REQUIREMENTS` en el listado, la prueba espera el editor de la nota con el panel de requisitos de T14 mostrando el requisito de título (localizador acotado) y la clave de `sessionStorage` ya borrada. Sin `.first()`/`.last()` de orden.
- **Skills:** no aplica.
- **Verificación:** `FO_TASK=T46 pnpm --filter @fo/web test:e2e t19-posts --repeat-each=5 --workers=2` en verde en los dos proyectos, y `t20-` en verde.

### T47 — `fix` serial: prueba de entrega de requisitos (T22) con el editor de T23
- **Objetivo:** que «publicación incompleta entrega requisitos al editor» de T22 pruebe la entrega completa ahora que existe el editor de álbum.
- **Origen:** suite integrada tras T23 (2026-12-03): `t22-albums.e2e.ts:211` espera `sessionStorage['fo:publish-missing:{id}']` en el editor, pero T23 la consume al cargar con `takePublishMissing`, así que llega `null` (desktop y móvil). Mismo caso que T46.
- **Rama:** `feat/004-t47-album-handoff-test` · **Tamaño:** S · **Puerto:** 5247
- **Depende de:** T22, T23
- **Criterios:** VB
- **Alcance:** `apps/web/e2e/t22-albums.e2e.ts`. Solo la prueba.
- **Entregable:** tras «Publicar» con `PUBLISH_REQUIREMENTS` en el listado, la prueba espera el editor del álbum con el panel de requisitos de T14 («Antes de publicar») mostrando «Agrega al menos una foto» (localizador acotado) y la clave de `sessionStorage` ya borrada. Sin `.first()`/`.last()` de orden. Formato con Prettier.
- **Skills:** no aplica.
- **Verificación:** `FO_TASK=T47 pnpm --filter @fo/web test:e2e t22-albums --repeat-each=5 --workers=2` en verde en los dos proyectos, `t23-` en verde y `pnpm exec prettier --check apps/web/e2e/t22-albums.e2e.ts`.

### T48 — `fix` serial: axe espera el fin de las animaciones
- **Objetivo:** que ninguna prueba `@axe` mida un diálogo a mitad de su animación de entrada.
- **Origen:** suites integradas del 2026-12-03 (T25, T29 y la raíz en `b98490a`): `t20-editor.e2e.ts:4` (móvil) falla de forma intermitente con `color-contrast` 4.46 sobre `dialog-content` con `motion-pop` y `dialog-overlay` con `motion-fade` (colores intermedios de la animación). Aislada pasa 10/10.
- **Rama:** `feat/004-t48-axe-animations` · **Tamaño:** S · **Puerto:** 5248
- **Depende de:** T02
- **Criterios:** VB
- **Alcance:** `apps/web/e2e/fixtures/axe.ts`. Solo el fixture.
- **Entregable:** `expectNoAxeViolations` espera a que terminen las animaciones en curso (`document.getAnimations()` → `finished`, ignorando las canceladas) antes de `analyze()`. Sin cambiar etiquetas ni reglas de axe.
- **Skills:** no aplica.
- **Verificación:** `FO_TASK=T48 pnpm --filter @fo/web test:e2e --grep @axe --workers=3` en verde y `t20-editor.e2e.ts:4 --repeat-each=10` en verde con la suite de fondo; Prettier.

### T49 — `fix` serial: `MediaEdit` a pantalla completa en móvil
- **Objetivo:** que el diálogo de texto alternativo y crédito (`MediaEdit`, T11) use la opción `fullscreen` de T45 como el resto de los diálogos del panel en móvil.
- **Origen:** decisión del coordinador del 2026-12-03 18:31 (T24): `media-edit.svelte` crea su propio `Dialog.Content` sin la opción; lo comparten T23 y T24.
- **Rama:** `feat/004-t49-media-edit-fullscreen` · **Tamaño:** S · **Puerto:** 5249
- **Depende de:** T09, T11, T45
- **Criterios:** VB
- **Alcance:** `apps/web/src/lib/components/admin/media-picker/media-edit.svelte`, `apps/web/src/lib/components/admin/dialogs/conflict-dialog.svelte` y `session-expired-dialog.svelte` (ampliación del 2026-12-03, revisión de T26: usan `Dialog.Content` sin `fullscreen`); E2E `apps/web/e2e/t49-*.e2e.ts`; evidencia `specs/004-frontend-mvp/evidence/T49/**`.
- **Entregable:** `fullscreen` activo en `MediaEdit` y en los diálogos anidados que abre (conflicto, sesión) si los crea él; bajo `md` ocupa el viewport con el pie fijo. Escritorio sin cambios.
- **Skills:** no aplica.
- **Verificación:** E2E a 375 (dimensiones del diálogo, sin desborde, axe) y 1280; `t11-`, `t23-` y `t24-` en verde; capturas 375/1280.

### T50 — `fix` serial: prueba de arrastre del editor de álbum (T23)
- **Objetivo:** que «arrastre envía el orden completo» de `t23-editor.e2e.ts` no falle bajo carga.
- **Origen:** 2026-12-03: la suite de T29 la reprodujo y, en la raíz sin T29, `--repeat-each=3` dio 1 fallo (`order` sigue `[]` o en el orden original). Suelta el ratón antes de que svelte-dnd-action marque el destino; mismo caso que T42 resolvió en T13.
- **Rama:** `feat/004-t50-album-drag-test` · **Tamaño:** S · **Puerto:** 5250
- **Depende de:** T23, T24, T42
- **Criterios:** VB
- **Alcance:** `apps/web/e2e/t23-editor.e2e.ts` y `apps/web/e2e/t24-media.e2e.ts` (ampliación del 2026-12-04). Solo esas pruebas.
- **Entregable (T24, ampliación):** «biblioteca y detalle @axe» (`t24-media.e2e.ts:5`) toma `items[0]` de `/api/admin/media`, que puede ser una imagen que otra prueba (p. ej. `t23.webp`) crea y borra en paralelo; falló así en la suite de T29 y aislada pasa 12/12. Usar un medio estable de la semilla (por nombre o id conocido) o uno propio creado y borrado por la prueba.
- **Entregable:** como T42 en T13: arrastrar por pasos, esperar a que el destino se marque (`[data-is-dnd-shadow-item-hint="true"]` acotado a la lista de fotos) antes de `mouse.up()`, y `expect.poll` del orden. Sin tiempos fijos ni `.first()`/`.last()` de orden.
- **Skills:** no aplica.
- **Verificación:** `FO_TASK=T50 pnpm --filter @fo/web test:e2e t23-editor --grep 'arrastre envía' --repeat-each=10 --workers=4` en verde con carga (a la vez `FO_TASK=T50 pnpm --filter @fo/web test:e2e t08- t11-`); `t24-media.e2e.ts:5 --repeat-each=10` a la vez que `t23-`; `t23-` y `t24-` en verde; Prettier.

### T51 — `fix` serial: resolución de rutas en el servidor (CA-49)
- **Objetivo:** que S-03 y S-05 no crezcan con cada ruta nueva y vuelvan a caber en ≤ 60 KB gzip.
- **Origen:** 2026-12-04: tras integrar T32 y T33, S-05 mide 61 539 B en la raíz (61 436 B en el worktree de T33). SvelteKit envía al cliente la lista completa de rutas en el chunk de entrada, así que cada ruta nueva suma bytes a toda página pública con CSR. Medición del coordinador (sin commit) con `router: { resolution: 'server' }`: S-05 58 241 B.
- **Rama:** `feat/004-t51-server-routing` · **Tamaño:** S · **Puerto:** 5251
- **Depende de:** T01, T33
- **Criterios:** CA-49, VB
- **Alcance:** `apps/web/vite.config.ts` (solo la opción `router` de `sveltekit()`), `apps/web/e2e/t51-*.e2e.ts`, `specs/004-frontend-mvp/checkpoints/T51.md`.
- **Entregable:** `router: { resolution: 'server' }` con un comentario que cite CA-49 y este origen. El panel (CSR) sigue navegando; CSP sin cambios.
- **Skills:** no aplica.
- **Verificación:** `node scripts/frontend/bundle-budget.mjs` (S-05 ≤ 61 440 B y menor que antes; anota S-05 y el resto); E2E `t51-` que navegue en cliente dentro del panel (p. ej. de Inicio a Notas y a Galería) y a una ruta del panel no visitada, sin violaciones de CSP; `t05-`, `t03-`, `t33-` en verde; `pnpm build && pnpm lint && pnpm typecheck`.

### T52 — `fix` serial: `preload-helper` sin excepción por nombre (CA-49)
- **Objetivo:** que `bundle-budget.mjs` no acepte sin inspeccionar un chunk solo porque se llame `preload-helper`.
- **Origen:** revisión de T33 (2026-12-04, hallazgo 1, `checkpoints/T33-review.md`): excepción preexistente de `87e2c38` (T02); el runtime `rolldown-runtime` ya se fija por hash.
- **Rama:** `feat/004-t52-budget-preload-helper` · **Tamaño:** S · **Puerto:** 5252
- **Depende de:** T02, T33
- **Criterios:** CA-49
- **Alcance:** `scripts/frontend/bundle-budget.mjs`, `specs/004-frontend-mvp/checkpoints/T52.md`.
- **Entregable:** el chunk sin mapa se acepta solo si es el `rolldown-runtime` fijado o un `preload-helper` cuyo contenido coincide con un hash fijado (o se inspecciona); cualquier otro chunk sin mapa falla cerrado.
- **Skills:** no aplica.
- **Verificación:** `node scripts/frontend/bundle-budget.mjs` en verde; comprobación temporal (restaurada) de que un `preload-helper` con contenido distinto hace fallar el verificador; `pnpm lint`.

### T53 — `fix` serial: `cross-spawn` vulnerable vía ESLint
- **Objetivo:** que `pnpm audit --prod --audit-level high` quede limpio.
- **Origen:** defecto D2 de T37 (2026-12-04): `cross-spawn@7.0.6` (1 crítica y 2 altas, GHSA-ghv9-86vm-4v8m, GHSA-m6qr-m48x-3xhh, GHSA-w3gc-668g-rf8f; afectan a Windows) llega por `eslint` desde `packages/config` (`dependencies`). Versiones corregidas: ≥ 7.1.1.
- **Rama:** `feat/004-t53-cross-spawn` · **Tamaño:** S · **Puerto:** 5253
- **Depende de:** T01, T37
- **Criterios:** CA-53
- **Alcance:** `pnpm-workspace.yaml` (solo `overrides`), `pnpm-lock.yaml`, `specs/004-frontend-mvp/checkpoints/T53.md`.
- **Entregable:** override con versión exacta `cross-spawn: 7.1.2` (las demás versiones del monorepo están fijadas), lockfile regenerado sin otros cambios de versiones.
- **Skills:** no aplica.
- **Verificación:** `pnpm install` y luego `pnpm install --frozen-lockfile`; `pnpm audit --prod --audit-level high` rc=0; `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`; diff del lockfile acotado a `cross-spawn`.

### T54 — `fix` serial: `state_read_outside_render` en el layout raíz
- **Objetivo:** que `/` no responda 500 en el primer arranque de `dev`.
- **Origen:** defecto D1 de T37 (2026-12-04) y registro previo: `apps/web/src/routes/+layout.svelte` lee `page.url` dentro de `<svelte:head>` para precargar la fuente de titulares solo en `/`; en arranque en frío de `dev` lanza `state_read_outside_render` (500). Producción no lo reprodujo.
- **Rama:** `feat/004-t54-root-layout-state` · **Tamaño:** S · **Puerto:** 5254
- **Depende de:** T01, T29
- **Criterios:** CA-51, CA-54
- **Alcance:** `apps/web/src/routes/+layout.svelte`, `apps/web/src/routes/(public)/+page.svelte` (solo `<svelte:head>`), `apps/web/e2e/t54-*.e2e.ts`, `specs/004-frontend-mvp/checkpoints/T54.md`.
- **Entregable:** la precarga de `alfa-slab-one-400.woff2` pasa al `<svelte:head>` de la portada; el layout raíz deja de importar `page` de `$app/state`. Mismo HTML en `/` (un solo `preload` de esa fuente) y en el resto (ninguno).
- **Skills:** no aplica.
- **Verificación:** E2E `t54-` (HTML de `/` con la precarga una vez; `/notas` sin ella); `t29-`, `t06-`, `t02-` en verde; presupuesto (S-01 y S-02 siguen en 0 B); `pnpm build && pnpm lint && pnpm typecheck`.

### T55 — `fix` serial: el gate del panel responde 500 bajo carga
- **Objetivo:** que la cadena del gate (`admin/(session)/+layout.server.ts` → `readSession`) no termine en 500 cuando el servidor está cargado.
- **Origen:** 2026-12-04: `t05-shell` «vista previa respeta gate de editor-temporal» (`chromium-mobile`) falla en 3 de 5 suites completas (`--workers=3`) y pasa siempre aislada; el `error-context` muestra la página de error del panel («Ocurrió un error»). `readSession` lanza ante cualquier respuesta no OK de `/api/auth/get-session`. Hipótesis del coordinador, sin confirmar: el limitador de Better Auth (`rateLimit` con `storage: 'database'`, regla por defecto para todas las rutas, incluida `get-session`) devuelve 429 o falla por contención de escritura en D1. T37 no lo reprodujo con 10 repeticiones.
- **Rama:** `feat/004-t55-session-under-load` · **Tamaño:** M · **Puerto:** 5255
- **Depende de:** T03, T05
- **Criterios:** CA-51, CA-54
- **Alcance:** `apps/web/src/lib/session/**` (y su prueba), `apps/web/playwright.config.ts` (solo para capturar la salida del servidor en un archivo), `packages/server/src/auth/better-auth.ts` (solo `rateLimit`) y su prueba, `apps/web/e2e/t55-*.e2e.ts`, `specs/004-frontend-mvp/checkpoints/T55.md`.
- **Entregable:** causa confirmada con la traza o el código de estado real; corrección en la causa (no reintentos ciegos ni ampliar tiempos de espera); `readSession` informa el código de estado en su error.
- **Skills:** no aplica.
- **Verificación:** reproducción antes y ausencia después (p. ej. ráfaga concurrente de `get-session` con la misma IP, o la suite completa con la salida del servidor capturada); `t03-`, `t05-`, `t15-`, `t16-` en verde; pruebas del servidor de `auth`.

### T56 — `fix` serial: retorno de foco en los diálogos de sesión y conflicto (CA-45)
- **Objetivo:** que al cerrar «Tu sesión expiró» o «Hay cambios más recientes» (Escape o botón) el foco vuelva al control que inició la acción.
- **Origen:** defectos D5 y D6 de T37 (2026-12-04), reproducidos en escritorio y móvil. Diagnóstico del coordinador: el botón Guardar del editor se deshabilita durante el guardado (`disabled={busy || !valid}` en `post-editor.svelte`), el navegador mueve el foco a `body` y `rememberFocus` (al abrirse el diálogo) guarda `body`. Afecta a todos los que abren esos diálogos (editor de notas, editor de álbum, sitio, biblioteca, selector de medios, transiciones editoriales).
- **Rama:** `feat/004-t56-dialog-focus` · **Tamaño:** S · **Puerto:** 5256
- **Depende de:** T09, T20, T37
- **Criterios:** CA-45
- **Alcance:** `apps/web/src/lib/components/admin/dialogs/session-expired-dialog.svelte`, `apps/web/src/lib/components/admin/dialogs/conflict-dialog.svelte`, `apps/web/e2e/t37-dialogs.e2e.ts` (solo quitar los `test.fixme` de D5/D6), `apps/web/e2e/t56-*.e2e.ts`, `specs/004-frontend-mvp/checkpoints/T56.md`.
- **Entregable:** corrección dentro de los dos diálogos, sin tocar a cada llamador (p. ej. recordar el último elemento que perdió el foco antes de abrirse si `activeElement` es `body`, y devolverlo si sigue en el documento y vuelve a estar habilitado; si no, un destino razonable documentado). Sin cambios visuales.
- **Skills:** no aplica.
- **Verificación:** los casos D5/D6 de `t37-dialogs` sin `fixme` en verde en escritorio y móvil; `t09-`, `t20-`, `t23-`, `t49-` en verde; `pnpm lint && pnpm typecheck`.

### T57 — `fix` serial: `widget` de Turnstile no reactivo en el formulario de contraseña
- **Objetivo:** eliminar la advertencia `non_reactive_update` de `svelte-check` (`password-form.svelte:39`: `let widget: Turnstile;` con `bind:this`, leído en `widget.reset()`) sin cambiar el comportamiento.
- **Origen:** única advertencia de `pnpm typecheck` desde T16; todas las suites la arrastran.
- **Rama:** `feat/004-t57-password-widget` · **Tamaño:** S · **Puerto:** 5257
- **Depende de:** T16
- **Criterios:** CA-51
- **Alcance:** `apps/web/src/lib/components/admin/password-form/**`, `specs/004-frontend-mvp/checkpoints/T57.md`.
- **Entregable:** `svelte-check` con 0 advertencias; Turnstile se reinicia tras un error igual que antes.
- **Skills:** no aplica.
- **Verificación:** `pnpm typecheck` sin advertencias; `FO_TASK=T57 pnpm --filter @fo/web test:e2e t16- t05- --workers=3`; `pnpm lint`.

### T58 — `fix` serial: `x-request-id` en errores por foto del uploader
- **Objetivo:** que un error 5xx al subir una foto muestre el ID de petición, como `api-client` (`kind: 'unexpected'`, `requestId`), en vez de descartarlo.
- **Origen:** T23 (2026-12-03): `uploader.svelte` solo copia `x-retry-after` de la respuesta XHR y `onfailure` entrega `ApiFailure` sin ID; propuesta aplazada «al cierre».
- **Rama:** `feat/004-t58-upload-request-id` · **Tamaño:** S · **Puerto:** 5258
- **Depende de:** T10, T23
- **Criterios:** CA-23
- **Alcance:** `apps/web/src/lib/components/admin/media/uploader.svelte`, su prueba unitaria o `apps/web/e2e/t58-*.e2e.ts`, `specs/004-frontend-mvp/checkpoints/T58.md`. Los consumidores (`medios`, `galeria/[id]`) no se tocan: si no muestran el ID ya presente en `ApiFailure`, bloqueo.
- **Entregable:** el uploader construye el `ApiFailure` de un 5xx con `requestId` leído de `x-request-id`; el texto visible usa el formato de error genérico existente (`@fo/shared/ui-text`).
- **Skills:** no aplica.
- **Verificación:** prueba con un 5xx simulado con `x-request-id`; `t10-`, `t23-` en verde; `pnpm lint && pnpm typecheck`.

### T59 — Cobertura completa de CA-44 y CA-46
- **Objetivo:** acreditar CA-44 y CA-46 sin «con límites»: axe en **todos** los diálogos, hojas y popovers del sitio y del panel, y con `prefers-reduced-motion: reduce`, ninguna transformación y solo fundidos ≤ 120 ms **durante** cada transición, no solo en reposo.
- **Origen:** revisión completa de la feature (`checkpoints/FEATURE-review.md`, bloqueante 2, 2026-12-05): T37 cubrió una muestra (tabla de límites de `checkpoints/T37.md` y `evidencia.md`).
- **Rama:** `feat/004-t59-a11y-coverage` · **Tamaño:** M · **Puerto:** 5259
- **Depende de:** T37
- **Criterios:** CA-44, CA-46
- **Alcance:** `apps/web/e2e/t59-*.e2e.ts` (nuevos; no se tocan las pruebas de T37 ni `t37-dialogs.e2e.ts`, que edita T56), `docs/frontend/evidencia.md` (solo las filas CA-44/CA-46 y la sección de límites), `specs/004-frontend-mvp/checkpoints/T59.md`. Defectos de la app → «Defectos para el coordinador»; no se corrige código de la app.
- **Entregable:** (1) inventario generado desde el código (`rg` de `Dialog.Root`, `AlertDialog.Root`, `Sheet`, `Popover`, menús) → tabla en el checkpoint: componente → ruta → cómo se abre → prueba que lo cubre; (2) una prueba por entrada que abre el diálogo y pasa axe (WCAG 2.2 A/AA) cuando las animaciones terminaron, en 375 y 1280; (3) con movimiento reducido, captura `document.getAnimations()` **justo al abrir y al cerrar** cada diálogo y cada transición de página, y comprueba que sus keyframes solo animan `opacity` y que `duration` ≤ 120 ms (y que las transiciones CSS en curso cumplen lo mismo); (4) evidencia actualizada.
- **Skills:** no aplica.
- **Verificación:** `FO_TASK=T59 pnpm --filter @fo/web test:e2e t59- --workers=3` en verde (o con defectos reportados y casos en `fixme` con referencia); `pnpm lint && pnpm typecheck`.

### T60 — `fix` serial: 500 intermitente al arrancar en frío el servidor de desarrollo
- **Objetivo:** que la primera carga de cualquier ruta tras arrancar `dev.sh` no responda 500 aunque lleguen varias peticiones a la vez, para que las pruebas E2E no fallen de forma intermitente.
- **Origen:** D1 de T37 (`state_read_outside_render`, corregido en T54) dejó un segundo síntoma: T54 cambió la precarga de fuentes a `import.meta.glob` porque «un import `?url` provocó TypeError en SSR de dev tras el error simulado de T29 bajo concurrencia». El 2026-12-05 T56 vio un 500 en el arranque en frío de `/dev/ui` (atribuido a `+layout.svelte:12`) y T58 un fallo al cargar `/dev/ui` con lint y typecheck en paralelo; ambos pasaron al repetir. Las suites integradas siguen en verde.
- **Rama:** `feat/004-t60-dev-cold-start` · **Tamaño:** M · **Puerto:** 5260
- **Depende de:** T54
- **Criterios:** CA-54
- **Alcance:** `apps/web/vite.config.ts` (solo `server.warmup` u `optimizeDeps`), `apps/web/src/routes/+layout.svelte`, `apps/web/playwright.config.ts` (solo `webServer`), `scripts/frontend/dev.sh`, `apps/web/e2e/t60-*.e2e.ts` o un script en `scripts/frontend/`, `specs/004-frontend-mvp/checkpoints/T60.md`, `specs/004-frontend-mvp/handoff/agy-T60.md`.
- **Entregable:** reproducción con traza del servidor (arranque en frío y ráfaga concurrente de rutas públicas, del panel y `/dev/ui`, con `FO_E2E_SERVER_LOG`), causa confirmada y corrección en su origen. No vale reintentar en las pruebas ni subir tiempos de espera. Si la causa es un error de Vite o del adaptador fuera del alcance, documentarla con la versión y una reproducción mínima y proponer la mitigación.
- **Skills:** no aplica.
- **Verificación:** la reproducción falla antes y pasa después (al menos 5 arranques en frío); `t54-`, `t05-`, `t09-` en verde; `pnpm lint && pnpm typecheck`.

### T61 — `fix` serial: región desplazable de `Select` accesible por teclado (T59-D1) y cierre de evidencia
- **Objetivo:** que axe no informe `scrollable-region-focusable` al abrir un `Select` con lista desplazable, sin empeorar la navegación por teclado de las opciones, y dejar la evidencia de CA-44/45/46 coherente con lo integrado.
- **Origen:** T59-D1 (2026-12-05): `[data-select-viewport]` sin foco ni contenido enfocable en bitácora (Acción en 375 y 1280, Usuario en 375) y categoría de notas (375). Sugerencias de las revisiones `T59-review.md` y `FEATURE-review-2.md`.
- **Rama:** `feat/004-t61-select-scroll-a11y` · **Tamaño:** S · **Puerto:** 5261
- **Depende de:** T59
- **Criterios:** CA-44
- **Alcance:** `apps/web/src/lib/components/ui/select/**`; `apps/web/e2e/t59-dialogs.e2e.ts` (solo retirar los `fixme` de T59-D1); `docs/frontend/evidencia.md` (filas CA-44/45/46 y «Límites conocidos»); `apps/web/AGENTS.md` (la frase «No se carga nada de terceros antes del clic»: añadir la excepción S-44 de la miniatura); `apps/web/src/routes/+layout.svelte` (solo el comentario de la precarga); `specs/004-frontend-mvp/checkpoints/T61.md`.
- **Entregable:** (1) corrección en `ui/select` (p. ej. hacer enfocable el viewport desplazable solo cuando desborda, o el patrón que recomiende bits-ui), comprobando que Flechas, Inicio/Fin, Escape y la selección siguen funcionando y que el foco no queda atrapado; (2) `fixme` de T59-D1 retirados; (3) `evidencia.md`: D5/D6 resueltos por T56 (ya no están en `fixme`), CA-45 acreditado, CA-44/46 según T59 y T61, y el límite de muestreo por fotograma de T59 (animaciones más cortas que un cuadro); (4) `AGENTS.md` alineado con S-44; (5) comentario de `+layout.svelte` corregido: la causa del `TypeError` fue la falta de `$app/tsconfig` antes de `svelte-kit sync` (T60), no el import `?url`.
- **Skills:** no aplica.
- **Verificación:** `FO_TASK=T61 pnpm --filter @fo/web test:e2e t59- t37-keyboard t20- --workers=3` en verde sin `fixme` de T59-D1 (y `--repeat-each=3` de los casos de selector); `pnpm lint && pnpm typecheck`.

### T62 — `fix` serial: imagen del editor sin `alt` mientras carga
- **Objetivo:** que el nodo de imagen del editor no muestre en el DOM un `<img>` sin `src` ni `alt` mientras se carga el medio.
- **Origen:** validación integrada final (2026-12-05): `t12-editor.e2e.ts:176` «fachadas completas y vista de prueba pasan axe» (`chromium-mobile`) falló con `image-alt` (crítico) en `#t12-content-image-… > img`, `html: "<img>"`. Aislada pasa 20/20: aparece cuando la API tarda. Causa (coordinador): `node-views.ts` añade `picture` al DOM antes de `load(id).then(show)`; `src`, `alt` y `hidden` solo se asignan en `show`.
- **Rama:** `feat/004-t62-editor-image-alt` · **Tamaño:** S · **Puerto:** 5262
- **Depende de:** T11, T12
- **Criterios:** CA-44
- **Alcance:** `apps/web/src/lib/components/admin/editor/node-views.ts`, una prueba en `apps/web/e2e/t62-*.e2e.ts` (o unitaria junto a `node-views.ts`), `specs/004-frontend-mvp/checkpoints/T62.md`.
- **Entregable:** el `<img>` empieza oculto (y sin exponerse a tecnologías de apoyo) hasta que `show` recibe el medio; durante la carga se muestra el estado de carga existente si lo hay. Prueba que retrase la respuesta del medio (`page.route` con demora) y pase axe durante la carga.
- **Skills:** no aplica.
- **Verificación:** la prueba nueva falla antes del cambio y pasa después; `t12-editor`, `t11-` en verde; `pnpm lint && pnpm typecheck` (0 advertencias).

## Trazabilidad

Cada pantalla, estado y componente del inventario aparece **exactamente una vez**.

| Inventario | Tarea | Inventario | Tarea | Inventario | Tarea |
|---|---|---|---|---|---|
| P-01 | T15 | A-07 | T09 | C-08 | T12 |
| P-02 | T18 | A-08 | T16 | C-09 | T09 |
| P-03 | T19 | A-09 | T17 | C-10 | T09 |
| P-04 | T20 | S-01 | T29 | C-11 | T08 |
| P-05 | T21 | S-02 | T30 | C-12 | T06 |
| P-06 | T22 | S-03 | T31 | C-13 | T04 |
| P-07 | T23 | S-04 | T32 | C-14 | T14 |
| P-08 | T24 | S-05 | T33 | C-15 | T14 |
| P-09 | T25 | S-06 | T34 | C-16 | T09 |
| P-10 | T26 | S-07 | T06 | C-17 | T09 |
| P-11 | T27 | S-08 | T06 | C-18 | T09 |
| P-12 | T26 | S-09 | T35 | C-19 | T14 |
| P-13 | T28 | S-10 | T35 | C-20 | T13 |
| P-14 | T17 | S-11 | T35 | C-21 | T03 |
| P-15 | T16 | C-01 | T11 | C-22 | T03 |
| A-01 | T15 | C-02 | T11 | C-23 | T03 |
| A-02 | T15 | C-03 | T10 | C-24 | T05 |
| A-03 | T15 | C-04 | T11 | C-25 | T03 |
| A-04 | T17 | C-05 | T11 | C-26 | T06 |
| A-05 | T17 | C-06 | T12 | C-27 | T07 |
| A-06 | T15 | C-07 | T12 | C-28 | T06 |

### Criterio → tarea

| CA | Tareas | CA | Tareas | CA | Tareas |
|---|---|---|---|---|---|
| CA-1 | T15 | CA-20 | T33 | CA-39 | T12 |
| CA-2 | T16 | CA-21 | T34 | CA-40 | T13 |
| CA-3 | T17 | CA-22 | T06 | CA-41 | T14 |
| CA-4 | T18 | CA-23 | T06 | CA-42 | TA1 |
| CA-5 | T19 | CA-24 | T35 | CA-43 | T01, T37 |
| CA-6 | T20 | CA-25 | T35 | CA-44 | T37 |
| CA-7 | T21 | CA-26 | T35 | CA-45 | T37 |
| CA-8 | T22 | CA-27 | T01 | CA-46 | T37 |
| CA-9 | T23 | CA-28 | T02 | CA-47 | T29, T37 |
| CA-10 | T24 | CA-29 | T03 | CA-48 | T29, T31, T33, T37 |
| CA-11 | T25 | CA-30 | T03 | CA-49 | T06, T31, T33, T37 |
| CA-12 | T26 | CA-31 | T04 | CA-50 | T29, T30, T31, T32, T33, T34, T37 |
| CA-13 | T26 | CA-32 | T05 | CA-51 | T30, T31, T33, T37 |
| CA-14 | T27 | CA-33 | T06 | CA-52 | T35, T37 |
| CA-15 | T28 | CA-34 | T07 | CA-53 | T03, T37 |
| CA-16 | T29 | CA-35 | T08 | CA-54 | T37 |
| CA-17 | T30 | CA-36 | T09 | CA-55 | T36 |
| CA-18 | T31 | CA-37 | T10 | CA-56 | tareas de UI, T37 |
| CA-19 | T32 | CA-38 | T11 | CA-57 | tareas de UI, T37 |
