# 004 — Frontend del MVP · Plan

- Fecha: 2026-11-30 00:10 CST (America/Mexico_City)
- Autor: coordinador (Claude), a petición explícita del usuario de dejar el backlog completo en esta sesión · revisado por: coordinador contra `docs/constitution.md`
- Spec: `specs/004-frontend-mvp/spec.md`

> Los encargos citan secciones de este plan. Cada implementer **valida contra la versión instalada**
> cualquier detalle de API de terceros (SvelteKit 3, Superforms, Bits UI, Tiptap, Playwright); si difiere,
> manda la librería y lo anota en su checkpoint.

## Contexto del código actual

- Verificado en `main` @ `f8b2bf7` (PR #8). La API está completa: `feat/001-api-mvp`, 002 y 003 están integradas en `main`. No hay ninguna rama de API por delante.
- `apps/web`: SvelteKit 3.4.1, Svelte 5.59.2, Vite 8.4.0, adapter-cloudflare 9.0.1. La configuración de Kit vive en `vite.config.ts` (no hay `svelte.config.js`). `hooks.server.ts` delega `/api/*` y `/media/*` y pone `noindex`. Una sola ruta (`/`, un título). Scripts: `dev` (puerto 5310 fijo), `build`, `typecheck`, `types`. **No hay** `src/lib`, `app.css`, `components.json`, Tailwind, shadcn, Vitest, Playwright, ni dependencias a `@fo/shared` o `@fo/db`.
- Spike T23 (001; rama `feat/001-t23-frontend-spike`, sin integrar): Tailwind 4.3.5, Bits UI 2.22.0, Superforms 3.1.0, Formsnap 2.1.0 y shadcn-svelte 1.8.2 funcionan. Ajustes: `alias: { $lib: 'src/lib' }` en Kit y `paths` en `tsconfig`, `zod4(schema, { config: { io: 'input' } })`, `overrides: runed 0.38.0`, refijar versiones tras el CLI, `form` no está en el registro (se usa `field` + envoltorios oficiales de Formsnap). **Sin verificar en navegador**: lo cubre T01 (smoke) y T04 (E2E de `/dev/ui`).
- Herramientas: `google-chrome` del sistema y cachés de Chromium 1248/1254 de Playwright. **Faltan** Playwright 1.65.1 (pide Chromium **1255**), `@axe-core/playwright` y `lighthouse`: los instala T01; T02 corre `playwright install chromium`.
- Prueba ajena que se rompería: `scripts/dev-headers.test.mjs` pide `GET /` → 200 en `vite dev` sin D1 migrada. T06 (que hace que `/` lea D1) la ajusta. `scripts/deploy-http.test.mjs` migra su D1 y compara `robots.txt` literal; `deploy-smoke.mjs` exige `Disallow: /` en todos los grupos: los ajusta T35 (S-33).
- `pnpm lint` pasa Prettier y ESLint por `packages` y `apps/web`; la regla `svelte/no-navigation-without-resolve` obliga a `resolve()` de `$app/paths`, que **solo acepta rutas existentes**: T03, T05 y T06 crean páginas provisionales de todas las rutas.
- `scripts/sdd/*` sirven tal cual con `004` (§Validación).
- `pnpm lint` revisa `apps/web` con Prettier: `apps/web/AGENTS.md` entra en `.prettierignore` para conservar el texto del usuario.

## Diseño

### Árbol de rutas y layouts

```
apps/web/src/routes/
  +layout.svelte (app.css) · +layout.ts (csr = false)                       T01
  +error.svelte (S-07, S-08)                                                 T06
  (public)/+layout.{server.ts,svelte}                                        T06
    +page.*                         S-01 T29   notas/+page.*         S-02 T30
    notas/[slug]/+page.*  (csr)     S-03 T31   galeria/+page.*       S-04 T32
    galeria/[slug]/+page.* (csr)    S-05 T33   aviso-de-privacidad/  S-06 T34
  (feeds)/sitemap.xml/+server.ts · (feeds)/notas/rss.xml/+server.ts          T35
  dev/ui/**  (csr, 404 fuera de desarrollo)                                  T04 (+ sections/tNN-*.svelte de cada tarea)
  admin/+layout.ts (ssr = false, csr = true) · +layout.svelte (toaster)      T03 · +error.svelte T05
    login/                          P-01 T15
    (session)/+layout.server.ts     sesión obligatoria (T03)
      cuenta/contrasena/            P-15 T16   (sin marco)
      (sin-marco)/notas/[id]/vista-previa/   P-05 T21
      (panel)/+layout.svelte        shell (T05)
        cuenta/                     P-14 T17   (accesible con gate 2FA)
        (gated)/+layout.server.ts   gates (T03)
          +page.*  P-02 T18 · notas/+page.* P-03 T19 · notas/{nueva,[id]}/ P-04 T20
          galeria/+page.* P-06 T22 · galeria/[id]/ P-07 T23 · medios/ P-08 T24
          (solo-admin)/+layout.*    C-24 (T05)
            redes/ P-09 T25 · sitio/ P-10+P-12 T26 · usuarios/ P-11 T27 · bitacora/ P-13 T28
```

Código compartido (`apps/web/src/lib/`): `components/ui/**` (T01) · `components/admin/{base,shell,data-table,dialogs,media,media-picker,editor,reorder,editorial,turnstile,toaster,…}` · `components/public/**` (T06 y S-xx) · `content/**` (T07: lectura y fachada, usado por público y panel) · `api-client/**`, `session/**` (T03) · `server/**` (`csp.ts` T03, `public-reader.ts` T06) · `format/**`, `media.ts` (T02) · `drafts/**` (T09).

### Datos por superficie (`AGENTS.md` §4)

- **Público:** `+page.server.ts` usa `lib/server/public-reader.ts#getReader(event)`, que por petición compone `createPublicReader({ ...createDeps({ db: createDb(env.DB), media: env.MEDIA, env, now, ctx: undefined, requestId }), readCache: createNoopReadCache() })` con `env` de `cloudflare:workers`. `createAuth` es perezoso y el público no lo invoca. Sin `fetch` ni `hc`. `ZodError` y `null` → `error(404)`; `redirect` → 301; página fuera de rango → 404 (S-29).
- **Panel:** `+page.ts` universal con `ssr = false` y `createApi(fetch)` (`hc<AppType>` solo como tipo). Mutaciones con la misma instancia. Formularios con Superforms en modo `SPA` y `zod4`/`zod4Client` sobre los esquemas de `@fo/shared`.
- **Excepción:** P-05 usa `getReader` en su `+page.server.ts` solo para encabezado y pie (S-26); la nota se pide con `hc`.

### Sesión y gates

- `lib/session/next-step.ts#nextStep(user)` (pura, con pruebas): `null → /admin/login` · `mustChangePassword → /admin/cuenta/contrasena` · `admin && !twoFactorEnabled → /admin/cuenta` · `ok`. Un solo lugar decide; lo usan los layouts, el login, P-15 y A-04.
- `(session)/+layout.server.ts`: pide `GET /api/auth/get-session` con `event.fetch` (enrutado interno a Hono, reenvía la cookie). `null` → `redirect(302, /admin/login?redirectTo=…)`. Devuelve `{ user, step }`. No depende de `url` para no repetirse en cada navegación.
- `(session)/(panel)/(gated)/+layout.server.ts`: si `step !== 'ok'` redirige. P-05 (fuera de `(panel)`) llama al mismo helper. P-15 redirige a quien no la necesita; con contraseña temporal, P-14 redirige a P-15.
- Con `ssr = false` esos `load` de servidor corren en la petición de datos (`__data.json`), una invocación separada: ~7 ms de CPU.
- **401 en acciones con cambios (A-07):** el mapeador devuelve `kind: 'session-expired'`; los formularios sucios (P-04, P-07, P-10) abren `SessionExpiredDialog` (T09): abre `/admin/login` en una pestaña nueva y, al volver el foco, relee la sesión; si es válida, cierra y deja reintentar sin perder el formulario. Así T09 no depende de T15. Sin cambios → `goto` a login. 403 de gate → releer sesión y `nextStep`.
- `redirectTo`: solo rutas que empiezan por `/admin` sin `//`, `\` ni esquema.

### Cliente de la API y mapeador de errores (`lib/api-client`)

- `createApi(fetch)` → `hc<AppType>('/', { fetch })`. Tipos con `InferRequestType`/`InferResponseType`.
- `call(promise)` → `{ ok: true, data } | { ok: false, error: ApiFailure }`, unión discriminada por `kind`: `api` (`code`, `message`, `details`, `status`), `auth` (`code`, `message` en español, `status`), `rate-limited` (`retryAfterSeconds`), `session-expired`, `gate` (`TWO_FACTOR_REQUIRED` | `PASSWORD_CHANGE_REQUIRED`), `network`, `unexpected` (`requestId` de `x-request-id`).
- Envolturas: `errorEnvelopeSchema` de `@fo/shared/errors` para `/api/admin/*`; `{ code, message }` para `/api/auth/*`; 429 por estado con `X-Retry-After` (o 60 s).
- `details` de `VALIDATION_ERROR`: `fieldErrors(details)` normaliza el arreglo `[{ path, code, message }]` y `{ fields }` a `Record<ruta, mensaje>`, y `{ mediaIds }` aparte. `missingRequirements(details)` para `PUBLISH_REQUIREMENTS`.
- Códigos de Better Auth en `@fo/shared/ui-text/auth.ts` (`INVALID_EMAIL_OR_PASSWORD`, `BANNED_USER`, `MISSING_RESPONSE`, `VERIFICATION_FAILED`, `INVALID_CODE`, `INVALID_BACKUP_CODE`, `INVALID_TWO_FACTOR_COOKIE`, `ACCOUNT_TEMPORARILY_LOCKED`, `TOO_MANY_ATTEMPTS*`, `INVALID_PASSWORD`, `PASSWORD_TOO_SHORT`, `PASSWORD_TOO_LONG`, `TOTP_ALREADY_ENABLED`, `TWO_FACTOR_REQUIRED`); desconocido → mensaje genérico.
- Cliente de auth: `createAuthClient` de `better-auth/svelte` + `twoFactorClient`, como documenta `docs/api/auth.md`.

### CSP y cabeceras (T03; ADR-0026)

- `kit.csp` en modo `auto` (hashes/nonces) con la base común, y `lib/server/csp.ts` ajusta por superficie en `hooks.server.ts`: público = embeds (`frame-src` 5 dominios, `script-src platform.twitter.com`, `img-src i.ytimg.com`); panel = lo anterior (botón «Probar» y vista previa) + `challenges.cloudflare.com` en `script-src` y `frame-src`. `style-src-attr 'unsafe-inline'` permitido (Bits UI posiciona con `style`); `script-src` sin `unsafe-*`. Tiptap con `injectCSS: false`. `img-src` incluye `data:` y `blob:` solo en el panel (vistas previas de subida) y el origen de `MEDIA_BASE_URL`.
- En páginas: HSTS, `nosniff`, `Referrer-Policy`, `frame-ancestors 'none'`, `Permissions-Policy`. `/admin/*`: `Cache-Control: private, no-store`. Se conserva `X-Robots-Tag: noindex` y la delegación actual.

### Catálogo de componentes compartidos

`/dev/ui` (T04) se construye **antes** que shells y pantallas: es la referencia visual común. Cada tarea de componentes agrega **su** sección `routes/dev/ui/sections/tNN-<slug>.svelte`, que la página descubre con `import.meta.glob`; nadie edita un índice común.

| Componente | Dueña | Lo consumen |
|---|---|---|
| C-01, C-02, C-04, C-05 | T11 | T12, T20, T23, T24, T26 |
| C-03 | T10 | T11, T23, T24 |
| C-06, C-07, C-08 | T12 | T20, T26 |
| C-09, C-10, C-16, C-17, C-18 (y A-07) | T09 | T11, T14, T17, T19, T20, T22–T27 |
| C-11 | T08 | T19, T22, T24, T27, T28 |
| C-12, C-26, C-28 | T06 | T21, T29–T34 |
| C-13 | T04 | T18–T23 |
| C-14, C-15, C-19 | T14 | T19, T20, T22, T23 |
| C-20 | T13 | T23, T25 |
| C-21, C-22, C-23, C-25 | T03 | panel completo |
| C-24 | T05 | T25–T28 |
| C-27 (y vista de lectura) | T07 | T12, T21, T29, T31, T34 |

### Textos de UI

Un archivo por módulo en `packages/shared/src/ui-text/`. T01 crea **todos** los esqueletos (`export const dashboardText = {} as const;`) y se importan por subruta (`@fo/shared/ui-text/dashboard`): **no hay `index.ts`**, así desaparece ese punto caliente. Dueñas:

- T03 `common`, `errors`, `auth` · T04 `devui` · T05 `shell` · T06 `public` · T07 `content` · T08 `data-table` · T09 `dialogs` · T10 `upload` · T11 `media` · T12 `editor` · T13 `reorder` · T14 `editorial`
- T15 `login` · T16 `password` · T17 `account` · T18 `dashboard` · T19 `posts-list` · T20 `post-editor` · T21 `preview` · T22 `albums-list` · T23 `album-editor` · T24 `media-library` · T25 `social` · T26 `settings`, `categories` · T27 `users` · T28 `audit`
- T29 `public-home` · T30 `public-posts` · T31 `public-post` · T32 `public-albums` · T33 `public-album` · T34 `public-privacy`

### Dependencias (lista cerrada; T01 instala todo con versión exacta)

| Para | Paquetes |
|---|---|
| Base | `@fo/shared`, `@fo/db` (workspace), `zod` 4.6.7, `hono` 4.13.23, `better-auth` 1.7.28, `drizzle-orm` 0.45.4 (solo si el tipo lo exige) |
| UI | `tailwindcss` y `@tailwindcss/vite` 4.3.5, `bits-ui` 2.22.0, `@internationalized/date` 3.12.4, `tailwind-variants` 3.3.0, `tw-animate-css` 1.4.0, `@lucide/svelte` 1.83.0, `cn` 0.5.2, `svelte-sonner` 1.2.3, `shadcn-svelte` 1.8.2 (CLI), `simple-icons` 16.39.0 (solo rutas SVG de marcas) |
| Formularios | `sveltekit-superforms` 3.1.0, `formsnap` 2.1.0 |
| Editor | `@tiptap/{core,pm,starter-kit,extensions}` 3.35.1 (sin `svelte-tiptap`) |
| Panel | `uqr` 0.1.3 (QR en SVG, sin red), `svelte-dnd-action` 0.9.81. Imágenes: **sin librería** (`createImageBitmap` + canvas) |
| Fuentes (dev) | `@fontsource/alfa-slab-one`, `@fontsource/zilla-slab`, `@fontsource-variable/libre-franklin` 5.3.0, `subset-font` 2.9.0 |
| Pruebas (dev) | `vitest` 4.1.12 (la del repo), `jsdom` 31.0.1, `@testing-library/svelte` 5.4.2, `@playwright/test` 1.65.1, `@axe-core/playwright` 4.14.1, `lighthouse` 13.6.0, `chrome-launcher` (la versión que exija), `tsx` 4.23.15, `prettier-plugin-tailwindcss` 0.8.1 |

`pnpm-workspace.yaml`: `overrides: runed 0.38.0` y las excepciones de antigüedad que pida pnpm, una por versión. Si una versión no es compatible (p. ej. `jsdom` o Tiptap), T01 elige la mayor compatible y lo anota. Componentes shadcn que se generan **todos** en T01: `button, input, textarea, label, field (+ envoltorios Formsnap), checkbox, switch, select, radio-group, tabs, accordion, dialog, alert-dialog, sheet, drawer, popover, dropdown-menu, tooltip, table, pagination, badge, avatar, card, separator, skeleton, progress, sonner, calendar, date-picker, scroll-area, toggle, toggle-group, alert, breadcrumb, aspect-ratio`. Los que el registro no tenga se anotan.

### Tipografías

`scripts/frontend/subset-fonts.mjs` (T01) toma los WOFF2 latinos de fontsource y genera subconjuntos con español (U+0020–007E, 00A0–00FF, 2013–2014, 2018–201D, 2022, 2026, 20AC) en `src/lib/assets/fonts/`, comprometidos con su licencia OFL. Pesos: Alfa Slab One 400; Zilla Slab 600 y 700; Libre Franklin variable 400–700. `@font-face` con `swap` y `size-adjust` de respaldo para el CLS. Precarga: Libre Franklin (toda la web) y, en la landing, Alfa Slab One. Presupuesto: ≤ 120 KB en total.

### Datos locales por worktree

- `scripts/frontend/dev-env.sh TNN`: crea `apps/web/.dev.vars` (modo 0600, ignorado por Git) desde `.dev.vars.example` con un `BETTER_AUTH_SECRET` aleatorio y `BETTER_AUTH_URL`, `PUBLIC_SITE_URL`, `MEDIA_BASE_URL` = `http://127.0.0.1:<puerto>`; corre `pnpm db:migrate:local` y `pnpm db:seed-demo`. Idempotente; nunca imprime secretos. `--reset` borra `apps/web/.wrangler`.
- `db:seed-demo` → `apps/web/scripts/seed-demo.ts` con `getPlatformProxy` (como `seed-admin`) y **los servicios y la API reales** (`createApp().request`), para que `content_html`, slugs y bitácora sean auténticos. Contenido: ~30 notas en los 3 estados y 3 categorías (con portada, sin portada, título de 300 caracteres, los 5 embeds, listas, citas, una con slug cambiado), 14 álbumes (24 fotos, 1 foto, vacío, archivado), ~60 imágenes placeholder (gris, etiqueta «Foto», varias proporciones, algunas sin alt), redes de todas las plataformas (una oculta), ajustes completos, y usuarios: `admin` (2FA activo), `admin-sin-2fa`, `editor`, `editor-temporal`, `editor-bloqueado`. Municipios mexicanos, nunca *lorem ipsum*, sin personas reales. Correos `@demo.invalid`; contraseñas de demostración y secreto TOTP generados por corrida en `apps/web/.wrangler/demo-accounts.json` (ignorado). Se niega a correr si el destino no es local.
- `db:seed` (001) se conserva. Sembrar siempre **antes** de levantar el servidor.

### Puertos

Servidor dev: **5200 + NN** (T07 → 5207; reviewer, el mismo, con el implementer detenido). TA1 no usa. Raíz integrada: **5200** (en los scripts, `T00` es la raíz). Build de producción (`preview`, Lighthouse, proyecto Playwright `preview`): **5400 + NN** (raíz 5400). `scripts/frontend/dev.sh TNN` usa `--strictPort`; se cierra al terminar.

### Pruebas y herramientas

| Herramienta | Qué hace |
|---|---|
| `scripts/frontend/screenshots.sh TNN [--check]` | Levanta o reutiliza el servidor, corre `apps/web/e2e/shots/tNN.shots.ts` (Playwright, proyecto `shots`) y guarda `specs/004-frontend-mvp/evidence/TNN/<nombre>-{375,1280}.jpg`. Los estados (carga, vacío, error, sin permiso) se fuerzan con `page.route` o con usuarios del seed. `--check` solo verifica que existan las declaradas. |
| `scripts/frontend/check-tokens.sh` | Falla con `#hex`, `rgb(`/`hsl(`/`oklch(`, valores arbitrarios de Tailwind (`-[…]`), `font-family`, `box-shadow` o `style=` con medidas fuera de `app.css`, en `src/**/*.{svelte,ts,css}`. Excepciones: `components/ui/**` solo para `[&…]`, `data-[…]` y variables `(--…)`; rutas SVG. Trae autoprueba (`--self-test`). Corre dentro de `pnpm lint`. |
| axe | `e2e/fixtures/axe.ts#expectNoAxeViolations(page)` con `wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa`. Etiqueta `@axe`. |
| `scripts/frontend/lighthouse.sh` | Build, semilla, `vite preview` (o `wrangler dev` sobre el build si el adaptador lo exige) y `lighthouse` móvil ×3 por URL; falla con mediana < 90, LCP ≥ 2.5 s o CLS ≥ 0.1. Omite solo `is-crawlable` (S-30). JSON resumido en `evidence/T37/`. |
| `scripts/frontend/bundle-budget.mjs` | Lee el manifiesto del build y suma el JS inicial por ruta pública (CA-49). |
| Vitest (`@fo/web`) | Utilidades y componentes (jsdom), junto al código (`*.test.ts`). Filtro por nombre: `pnpm --filter @fo/web test -- <nombre>`. |
| Playwright | Proyectos `chromium-desktop` (1280), `chromium-mobile` (375, táctil), `shots` y `preview`. `globalSetup` inicia sesión por API una vez por rol (TOTP calculado) y guarda `storageState` en `apps/web/e2e/.auth/` (ignorado). Cada worker envía un `cf-connecting-ip` propio para no chocar con el límite de 5 por minuto. El script de Turnstile se intercepta con un doble determinista; `siteverify` usa las claves de prueba y **requiere red**. Archivo por tarea: `e2e/tNN-<slug>.e2e.ts`; críticos en `e2e/critical/` (T37). |

### Protocolo de diseño en tres capas

1. **Implementer:** `AGENTS.md` §5 completo. Lee los `SKILL.md` (rutas en `docs/frontend/skills.md`), implementa, se autorrevisa con Impeccable (`audit` + `critique`) y Taste §5 (y Emil si hay interacción) y lo registra en `## Skills`.
2. **Reviewer Codex independiente:** repite por su cuenta la auditoría y la crítica de Impeccable, los criterios de Taste y los de Emil (`review-animations`); corre axe, `check-tokens` y las pruebas; compara con la ficha (endpoints, campos, errores, 4 estados) y toma **sus propias** capturas (`evidence/TNN/review/`, sin commit).
3. **Coordinador:** abre y mira cada captura contra `DESIGN.md` y la ficha, revisa `## Skills` y corre `check-tokens`.

**Bloquea:** contradecir `DESIGN.md` · una violación de accesibilidad (axe, teclado, foco, objetivo < 44px) · un estado faltante · un error de contrato (endpoint, campo, límite, código de error, permiso) · un problema visual evidente en 375px o 1280px (desborde, corte, solape, texto ilegible) · un incumplimiento de seguridad o de rendimiento con CA. **No bloquea:** preferencias de gusto que no contradicen nada: son sugerencias y se anotan.

## Propiedad de archivos

`W` = `apps/web`, `R` = `apps/web/src/routes`, `L` = `apps/web/src/lib`, `G` = `R/admin/(session)/(panel)/(gated)`, `UT` = `packages/shared/src/ui-text`.

### Puntos calientes (dueño único; después, solo lectura)

| Archivo | Dueño | Regla |
|---|---|---|
| `package.json` (raíz, `W`, `packages/config`), `pnpm-lock.yaml`, `pnpm-workspace.yaml` | **T01** | Nadie más. Falta algo → bloqueo → tarea `fix` serial. |
| `W/{vite.config.ts,tsconfig.json,components.json,vitest.config.ts}`, `W/src/{app.css,app.html,app.d.ts}`, `R/+layout.{svelte,ts}`, `L/utils.ts`, `L/components/ui/**`, `L/hooks/**`, `L/assets/**`, `.gitignore`, `packages/config/**`, `eslint.config.js` | **T01** | Solo lectura. Un cambio en `ui/` o `app.css` = `fix` serial. `vite.config.ts`: T03 puede agregar `csp`. |
| `W/src/hooks.server.ts`, `L/server/csp.ts`, `R/admin/+layout.{ts,svelte}`, `R/admin/(session)/+layout.server.ts`, `G/+layout.server.ts`, `L/api-client/**`, `L/session/**` | **T03** | Solo lectura. |
| `R/+error.svelte`, `R/(public)/+layout.*`, `L/server/public-reader.ts` | **T06** | Solo lectura. |
| `R/admin/+error.svelte`, `R/admin/(session)/(panel)/+layout.*`, `G/(solo-admin)/+layout.*`, `L/components/admin/shell/**` (incluye `nav.ts`) | **T05** | Solo lectura. |
| `UT/*.ts` | T01 crea; después, la tarea dueña de cada módulo (tabla siguiente) | Nadie edita el de otro. Sin `index.ts`. |
| `W/playwright.config.ts`, `W/e2e/fixtures/**`, `W/e2e/global-setup.ts`, `W/scripts/**`, `scripts/frontend/**` (menos `check-tokens.sh` y `subset-fonts.mjs`, T01; `check-guide.mjs`, T36) | **T02** | Solo lectura. |
| `R/dev/ui/+*`, `R/dev/ui/sections/_*` | **T04** | Cada tarea solo agrega su `sections/tNN-*.svelte`. |
| `DESIGN.md`, `AGENTS.md`, `apps/web/AGENTS.md`, `docs/**` (menos lo asignado), `MEMORY.md`, `PROYECTO.md`, `specs/**/{spec,plan,tasks,checkpoint}.md` | **coordinador** | Ningún worker los edita. Propuestas en el checkpoint. |
| `packages/server/**`, `packages/db/**`, `packages/shared/src/**` (menos `ui-text/`) | — | **Ningún worker de UI los toca.** Solo TA1, con su lista literal. |

### Por tarea

| Tarea | Archivos propios |
|---|---|
| T01 | los de arriba; `scripts/frontend/{check-tokens.sh,subset-fonts.mjs}`; `UT/*.ts` (esqueletos de todos los módulos); `README.md` (sección *Frontend*) |
| TA1 | `packages/server/src/modules/posts/public-{service,repository}.ts`, `packages/server/src/public/index.ts`, `packages/shared/src/schemas/public.ts`, `packages/server/test/public/**`, `docs/api/public.md` |
| T02 | los de arriba; `L/format/**`, `L/media.ts`, `L/media.test.ts`, `PRODUCT.md`, `docs/frontend/herramientas.md`, `W/e2e/t02-*`, `W/e2e/shots/t02.shots.ts` |
| T03 | los de arriba; `L/components/admin/{turnstile,toaster}/**`, `UT/{errors,auth,common}.ts`; páginas provisionales de `R/admin/login`, `R/admin/(session)/cuenta/contrasena`, `R/admin/(session)/(panel)/cuenta` y `G/+page.svelte` (las reemplazan T15, T16, T17 y T18); `W/vite.config.ts` (solo `csp`) |
| T04 | `R/dev/ui/**` (base), `L/components/admin/base/**`, `UT/devui.ts` |
| T05 | los de arriba; páginas provisionales de las demás rutas de `G/**` y `R/admin/(session)/(sin-marco)/**` (las reemplaza su tarea); `UT/shell.ts` |
| T06 | los de arriba; `L/components/public/{layout,seo,media,pagination,cards}/**` (incluye `card-news` y `card-album`), páginas provisionales de `R/(public)/**`, `UT/public.ts`, `scripts/dev-headers.test.mjs`; borra `R/+page.svelte` |
| T07 | `L/content/**`, `UT/content.ts` |
| T08 | `L/components/admin/data-table/**`, `UT/data-table.ts` |
| T09 | `L/components/admin/dialogs/**`, `L/drafts/**`, `UT/dialogs.ts` |
| T10 | `L/components/admin/media/**`, `UT/upload.ts` |
| T11 | `L/components/admin/media-picker/**`, `UT/media.ts` |
| T12 | `L/components/admin/editor/**`, `UT/editor.ts` |
| T13 | `L/components/admin/reorder/**`, `UT/reorder.ts` |
| T14 | `L/components/admin/editorial/**`, `UT/editorial.ts` |
| T15 | `R/admin/login/**`, `L/components/admin/login-form/**`, `UT/login.ts` |
| T16 | `R/admin/(session)/cuenta/contrasena/**`, `L/components/admin/password-form/**`, `UT/password.ts` |
| T17 | `R/admin/(session)/(panel)/cuenta/**`, `L/components/admin/two-factor/**`, `UT/account.ts` |
| T18 | `G/+page.*`, `L/components/admin/dashboard/**`, `UT/dashboard.ts` |
| T19 | `G/notas/+page.*`, `L/components/admin/posts-list/**`, `UT/posts-list.ts` |
| T20 | `G/notas/nueva/**`, `G/notas/[id]/**`, `L/components/admin/post-editor/**`, `UT/post-editor.ts` |
| T21 | `R/admin/(session)/(sin-marco)/**`, `UT/preview.ts` |
| T22 | `G/galeria/+page.*`, `L/components/admin/albums-list/**`, `UT/albums-list.ts` |
| T23 | `G/galeria/[id]/**`, `L/components/admin/album-editor/**`, `UT/album-editor.ts` |
| T24 | `G/medios/**`, `L/components/admin/media-library/**`, `UT/media-library.ts` |
| T25 | `G/(solo-admin)/redes/**`, `L/components/admin/social/**`, `UT/social.ts` |
| T26 | `G/(solo-admin)/sitio/**`, `L/components/admin/{settings,categories}/**`, `UT/{settings,categories}.ts` |
| T27 | `G/(solo-admin)/usuarios/**`, `L/components/admin/users/**`, `UT/users.ts` |
| T28 | `G/(solo-admin)/bitacora/**`, `L/components/admin/audit/**`, `UT/audit.ts` |
| T29 | `R/(public)/+page.*`, `L/components/public/home/**`, `UT/public-home.ts` |
| T30 | `R/(public)/notas/+page.*`, `L/components/public/posts/**`, `UT/public-posts.ts` |
| T31 | `R/(public)/notas/[slug]/**`, `L/components/public/post/**`, `UT/public-post.ts` |
| T32 | `R/(public)/galeria/+page.*`, `L/components/public/albums/**`, `UT/public-albums.ts` |
| T33 | `R/(public)/galeria/[slug]/**`, `L/components/public/lightbox/**`, `UT/public-album.ts` |
| T34 | `R/(public)/aviso-de-privacidad/**`, `UT/public-privacy.ts` |
| T35 | `R/(feeds)/**`, `W/static/robots.txt`, `scripts/{deploy-smoke.mjs,deploy-smoke.test.mjs,deploy-http.test.mjs}` |
| T36 | `docs/guia-del-panel.md`, `docs/guia-del-panel/**`, `scripts/frontend/check-guide.mjs` |
| T37 | `W/e2e/critical/**`, `W/e2e/t37-*`, `docs/frontend/evidencia.md`, `specs/004-frontend-mvp/evidence/T37/**` |

Además, cada tarea de UI es dueña de: `W/e2e/tNN-*.e2e.ts`, `W/e2e/shots/tNN.shots.ts`, `R/dev/ui/sections/tNN-*.svelte`, `specs/004-frontend-mvp/evidence/TNN/**` y `specs/004-frontend-mvp/checkpoints/TNN.md`.

**Si una tarea necesita una dependencia, un script o un cambio fuera de su zona:** lo anota como bloqueo y para. El coordinador (1) lo amplía en esa tarea si ninguna activa toca ese archivo, o (2) crea una tarea `fix` serial (T38+). Con `package.json` y `pnpm-lock.yaml`, siempre (2).

## Decisiones

| # | Decisión | Alternativa descartada | Motivo |
|---|----------|------------------------|--------|
| P-1 | Feature 004 desde `main` | 002, como pedía el encargo | 002 y 003 existen; chocarían ramas, worktrees y `status.sh`. Decisión del usuario. |
| P-2 | Fundación partida en T01 (dependencias, tokens, `ui/`) y T02 (herramientas, seed, contexto de skills) | Una sola tarea | No cabe en una sesión. T01 conserva todo lo que toca el lockfile. |
| P-3 | T03 y T04 en paralelo tras T02 | Serie completa | No comparten archivos; `/dev/ui` no necesita sesión. |
| P-4 | T07 nueva: vista de lectura y fachada | Dentro de S-03 y Tiptap | La usan público, vista previa y editor; si viviera en S-03, el panel importaría de `components/public`. |
| P-5 | Medios partido en T10 (subida) y T11 (selector, alt y aviso) | Una tarea | Dos sesiones; P-08 y P-07 necesitan ambas. |
| P-6 | T14 nueva: transiciones, requisitos y slug | Repartir entre pantallas | P-03, P-04, P-06 y P-07 los comparten. |
| P-7 | Panel `ssr = false`; público SSR y `csr = false` por defecto | SSR en todo | CPU de 10 ms (ADR-0034) y JS público mínimo (S-45). |
| P-8 | Guardia en `+layout.server.ts` por grupo de rutas | En `hooks.server.ts` por prefijo | Cada grupo declara su gate; el hook queda para cabeceras. |
| P-9 | `ui-text` por módulo, sin barrel | `index.ts` | Elimina un punto caliente; `@fo/shared` ya exporta por subrutas. |
| P-10 | Páginas provisionales de todas las rutas en T03, T05 y T06 | Enlaces sin `resolve()` | `resolve()` tipado exige que la ruta exista. |
| P-11 | `lighthouse` directo | `@lhci/cli` | LHCI arrastra una versión anterior y más dependencias; basta un script con aserciones. |
| P-12 | Compresión propia con canvas | `browser-image-compression` | Pocas líneas, sin dependencia; el recodificado ya quita EXIF. |
| P-13 | Seed de demostración por la API real | SQL | El HTML, los slugs y la bitácora deben ser los que genera el servidor. |
| P-14 | `better-auth/svelte` como cliente de auth | `fetch` a mano | Lo documenta la API; tipado. |
| P-15 | Evidencia JPEG | PNG | Peso del repo (S-50). |
| P-16 | Sin PWA, sin *service worker*, sin *remote functions* de Kit | — | Fuera del MVP y fuera del contrato hc/servicios. |

**ADR que escribe el coordinador** al integrar: ADR-0036 (panel sin SSR y CSP por superficie; con T03) y ADR-0037 (`robots.txt` con bots de vista previa; con T35), más la nota en ADR-0026.

## Pruebas por criterio

| CA | Prueba | Comando |
|----|--------|---------|
| CA-1…CA-15 | `e2e/t15…t28-*.e2e.ts`, Vitest de cada carpeta, capturas | VB con su `tNN` (spec) |
| CA-16…CA-23 | `e2e/t29…t34`, `t06` | VB con su `tNN` |
| CA-24, CA-26 | `e2e/t35-feeds.e2e.ts` | `pnpm --filter @fo/web test:e2e t35` |
| CA-25 | `scripts/deploy-*.test.mjs` | `pnpm test:deploy` |
| CA-27 | suite + smoke de componentes | `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm --filter @fo/web test && pnpm build` |
| CA-28 | `e2e/t02`, `format`, `media` | `scripts/frontend/dev-env.sh T02 && pnpm --filter @fo/web test:e2e t02` |
| CA-29, CA-30 | `api-client`, `session`, `e2e/t03` | `pnpm --filter @fo/web test -- api-client session && pnpm --filter @fo/web test:e2e t03` |
| CA-31…CA-41 | `e2e/t04…t14` sobre `/dev/ui`, Vitest | VB con su `tNN` |
| CA-42 | `packages/server/test/public` | `pnpm --filter @fo/server test -- public` |
| CA-43 | script | `scripts/frontend/check-tokens.sh` |
| CA-44, 45, 46, 48 (INP), 50, 51, 53, 54 | Playwright por etiqueta | `pnpm --filter @fo/web test:e2e --grep @<etiqueta>` |
| CA-47, CA-48 | Lighthouse | `scripts/frontend/lighthouse.sh` |
| CA-49 | presupuesto | `node scripts/frontend/bundle-budget.mjs` |
| CA-52 | despliegue | `pnpm test:deploy` |
| CA-55 | guía | `node scripts/frontend/check-guide.mjs` |
| CA-56, CA-57 | checkpoint y evidencia | `grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/TNN.md` · `scripts/frontend/screenshots.sh TNN --check` |

## Riesgos

| Riesgo | Mitigación |
|--------|------------|
| SvelteKit 3 difiere de la documentación (Kit 2) que conocen los workers | «Manda la librería»; el spike T23 y `node_modules` son la referencia. T01 y T03 lo resuelven temprano. |
| Kit: `$app/environment`, `resolve`, `kit.csp` o `preview` con adapter 9 | T01 y T03 lo prueban; si `vite preview` no sirve, `wrangler dev` sobre el build. |
| `event.fetch` a `/api/auth/get-session` en `load` no llega a Hono o pierde cookies | T03 lo prueba en dev y en el build; alternativa: `getApp().fetch` en el `load`. |
| Límite de 5 intentos por minuto en E2E | Sesión por API una vez por rol e IP distinta por worker de Playwright. |
| `siteverify` sin red | E2E de login lo requieren; si falla, bloqueo con evidencia, sin cambiar el servidor. |
| Peso del editor en el panel | Import dinámico del editor; nunca en rutas públicas (CA-49). |
| Bits UI + `runed` 0.38 sin probar completo | T01 genera todos y T04 los ejercita en navegador. |
| Las skills contradicen `DESIGN.md` | Tabla de aplicabilidad en `docs/frontend/skills.md`; lo demás, propuesta en el checkpoint. |
| Evidencia pesada | JPEG ≤ 300 KB, solo lo de la tarjeta. |
| Cuota de Codex (38 tareas con revisión) | Tope de 3, prioridad al camino crítico, pausa con < 15 %. |
| Una pantalla descubre un hueco de la API | Bloqueo → pregunta al usuario; nunca se cambia la API por su cuenta. |
| `pnpm test` de la raíz con `vite dev` sin D1 | T06 ajusta `dev-headers.test.mjs` a una ruta sin BD. |

## Validación de los scripts SDD con la 004

`new-worktree.sh 004-frontend-mvp TNN <slug>` crea `feat/004-tnn-<slug>` y `../fuerza-obradorista.worktrees/004-TNN`; `TA1` → `feat/004-ta1-<slug>` y `004-TA1`. `dispatch.sh`, `status.sh 004`, `codex-session.sh`, `now.sh` y `check.sh` no necesitan cambios.

## Desglose propuesto

38 tareas (T01–T37 y TA1) con tarjetas, tandas, camino crítico y trazabilidad en `tasks.md`.

## Preguntas

- (ninguna bloqueante)
