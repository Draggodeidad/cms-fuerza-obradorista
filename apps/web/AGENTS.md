# AGENTS.md — Frontend (`apps/web`)

> Instrucciones para agentes de IA que trabajan en el **frontend** de Fuerza Obradorista: sitio público y panel `/admin`, ambos dentro de la app SvelteKit.
> **Fuera de alcance:** `packages/server`, `packages/db` y las migraciones. Si una tarea de frontend parece requerir cambiar la API, la base de datos o un esquema de `packages/shared`, **detente y repórtalo**. No lo cambies tú.

## 1. Fuentes de verdad (en este orden)

1. **La API (Hono, `packages/server`) es la fuente de verdad de datos y reglas.** El frontend muestra y edita lo que la API expone; no inventa campos, estados ni reglas de negocio.
2. **`packages/shared`**: esquemas Zod, enums (`status`, `role`, plataformas), constantes y textos de la UI. Se importan, nunca se copian.
3. **`docs/frontend/inventario-pantallas.md`**: qué pantallas existen, qué endpoints usa cada una, qué campos y qué errores manejan.
4. **`DESIGN.md`** (raíz del repo): tokens y reglas visuales. Ningún valor visual fuera de ahí.
5. **`PROYECTO.md`**: contexto de producto (§4 sitio público, §5 panel, §13 rendimiento, §14 seguridad, §15 accesibilidad).

Si estas fuentes se contradicen, gana la de número menor. Avisa de la contradicción en tu respuesta.

## 2. Stack

- **SvelteKit + TypeScript estricto**, **Svelte 5 con runes** (`$state`, `$derived`, `$effect`, `$props`). Prohibida la sintaxis antigua (`export let`, `$:`, stores para estado local).
- **Tailwind CSS v4** con tokens en `@theme` (`src/app.css`), generados a partir de `DESIGN.md`.
- **shadcn-svelte** (Bits UI) en `src/lib/components/ui`. Se personaliza con tokens; no se reemplaza por componentes hechos a mano sin una razón escrita.
- **Formularios:** Superforms + Formsnap con el **mismo esquema Zod** de `packages/shared` que valida la API.
- **Editor:** Tiptap, **solo en `/admin`**, con la lista cerrada de nodos de PROYECTO.md §5.3–5.4.
- **Cliente de la API:** `hc` de Hono, tipado (`src/lib/api-client`). Los tipos de petición y respuesta se infieren; no se escriben a mano.

## 3. Estructura

```
apps/web/src/
├── routes/
│   ├── (public)/          # /, /notas, /notas/[slug], /galeria, /galeria/[slug], /aviso-de-privacidad
│   └── admin/             # login, inicio, notas, galeria, medios, redes, sitio, usuarios, bitacora, cuenta
├── lib/
│   ├── components/
│   │   ├── ui/            # shadcn-svelte (generado + tokens)
│   │   ├── public/        # componentes del sitio (card-news, hero, share-buttons, embed-facade, lightbox…)
│   │   └── admin/         # componentes del panel (data-table, page-header, media-picker, uploader, confirm-dialog…)
│   ├── api-client/        # instancia de hc + helpers de error
│   ├── format/            # fechas es-MX / America/Mexico_City, tamaños de archivo, etc.
│   └── media.ts           # mediaUrl(key) — única forma de construir URLs de imágenes
├── hooks.server.ts        # (no tocar sin pedirlo) delega /api y /media a Hono, protege /admin
└── app.css                # Tailwind v4 + tokens de DESIGN.md
```

Si una pieza se usa en ambas superficies, va en `components/ui` o en `lib/`. Un componente público no importa nada de `components/admin`, y al revés tampoco.

## 4. Cómo se obtienen los datos

| Superficie | Cómo | Regla |
|---|---|---|
| **Sitio público** | `+page.server.ts` → `load` llama **directo a los servicios** de `packages/server` (sin HTTP) | Nunca uses `hc` ni `fetch('/api/…')` en páginas públicas. |
| **Panel `/admin`** | `hc` contra `/api/admin/*` y Better Auth en `/api/auth/*` | Nunca importes servicios ni repositorios del servidor en el panel. |

- **Errores de la API:** forma única `{ error: { code, message, details? } }`.
  - Muestra `message` al usuario.
  - Usa `code` para decidir el comportamiento: `CONFLICT` → ofrecer recargar; `MEDIA_IN_USE` → listar los usos; `LAST_ADMIN` → explicar la regla; `VALIDATION_ERROR` → pintar `details` en cada campo.
  - Todo esto se resuelve en un solo helper en `api-client`, no `try/catch` sueltos por pantalla.
- **HTTP:** 401 → redirigir a `/admin/login`; 403 → pantalla o aviso de "No tienes permiso"; 413 y 415 → mensaje en el uploader; 429 → "Demasiados intentos, espera un momento".
- **Concurrencia:** todo `PATCH` envía el `updatedAt` que se leyó. Un 409 nunca se reintenta solo.
- **Paginación:** `page` y `pageSize` (máximo 50) viven en la URL (`?pagina=2` en público, `?page=2` en el panel), para que se pueda compartir y volver atrás.
- **Permisos:** la UI oculta lo que el rol no puede hacer (tabla de PROYECTO.md §3), pero **la seguridad la pone la API**. Nunca asumas que ocultar un botón protege algo.

## 5. Diseño

- **Lee `DESIGN.md` antes de crear o cambiar cualquier componente.**
- **Cero valores sueltos:** nada de `#hex`, `px` arbitrarios (`w-[37px]`), fuentes ni sombras que no salgan de los tokens. Si falta un token, propónlo; no lo inventes en el componente.
- **Dos superficies, un sistema:** el sitio público es editorial (slab serif, `paper`, reglas); el panel es sereno (Libre Franklin, `surface`, guinda solo en la acción principal). Revisa la tabla de §Overview de `DESIGN.md`.
- **No hay maquetas externas.** La referencia visual es `DESIGN.md` más el catálogo vivo de componentes (`/dev/ui`, solo en desarrollo). Si una pantalla necesita un patrón que el catálogo no tiene, primero se agrega al catálogo.
- **Skills de diseño obligatorias en toda tarea de UI.** Las rutas de cada `SKILL.md` están en `docs/frontend/skills.md`.
  1. **Antes de escribir código:** lee `DESIGN.md`, esta guía, la ficha de la pantalla en `inventario-pantallas.md` y los `SKILL.md` de **Taste Skill** e **Impeccable**. Si la tarea tiene interacción o movimiento (diálogos, hojas, arrastrar, toasts, visor, transiciones), lee también el de **Emil Kowalski**.
  2. **Implementa** aplicando sus principios dentro de los límites de `DESIGN.md`.
  3. **Autorrevisión antes de entregar:** pasa la pantalla por los procedimientos de auditoría y crítica de Impeccable y por los criterios de Taste Skill. Si hay movimiento, revísalo con los criterios de Emil Kowalski. Corrige lo que salga.
  4. **Registra** en el checkpoint de la tarea qué skills y qué comandos o procedimientos usaste, qué hallazgos corregiste y cuáles descartaste y por qué.
- **Si una skill contradice `DESIGN.md`** (otra fuente, otro color, más animación, otro radio), gana `DESIGN.md`. Anota la sugerencia como propuesta en el checkpoint, no la apliques.
- **Evidencia visual:** cada pantalla entrega capturas en 375px y 1280px (y la de los estados que pida la tarea) en `specs/<feature>/evidence/TNN/`, generadas con el script de capturas del repo.

## 6. Reglas por superficie

**Sitio público**

- Mínimo de JavaScript. Nada de Tiptap, ni librerías de animación, ni código del panel. Revisa el bundle si agregas una dependencia.
- **Rendimiento (móvil, 4G):** LCP < 2.5 s, CLS < 0.1, INP < 200 ms, Lighthouse ≥ 90 en las cuatro categorías.
- Imagen del hero con `fetchpriority="high"`; el resto con `loading="lazy"`. Siempre `width` y `height`, y `srcset` con la miniatura (400w) y la completa (1920w).
- `{@html}` **solo** para `content_html`, `about_content_html` y `privacy_content_html`, que llegan saneados del servidor. Nunca para otro dato.
- Los embeds son siempre **fachada de "clic para cargar"** (PROYECTO.md §5.4). La miniatura de YouTube se carga desde `i.ytimg.com` antes del clic como excepción S-44; el reproductor se carga solo después del clic.
- Cada página define título, descripción, canonical y Open Graph. Las notas, además, JSON-LD `NewsArticle`.

**Panel**

- Responsive real: el equipo publica desde el celular durante los eventos.
- Toda pantalla tiene estados de **carga, vacío, error y sin permiso**.
- Las acciones destructivas piden escribir el nombre del elemento.
- El editor de notas guarda un respaldo en `localStorage` cada pocos segundos y avisa al salir con cambios sin guardar.
- **Imágenes:** compresión en el navegador antes de subir (WebP, 1920px y miniatura de 400px, sin EXIF), subida de 3 en 3 con progreso y reintento por archivo. Texto alternativo obligatorio para publicar.
- **Flujos de cuenta:** un admin sin 2FA solo puede entrar a `/admin/cuenta`. Un usuario con contraseña temporal debe cambiarla antes de usar el panel.

## 7. Accesibilidad (WCAG 2.2 AA)

- HTML semántico: un `h1` por página, jerarquía de títulos correcta, `nav`, `main` y `footer`.
- Todo funciona con teclado. Foco visible con el token `focus`. Enlace "Saltar al contenido".
- Cada campo tiene `label`, y los errores van asociados con `aria-describedby`.
- No quites los roles ARIA de Bits UI. Respeta `prefers-reduced-motion`.

## 8. Textos e idioma

- **El código va en inglés; los textos de la UI y las URLs públicas, en español de México.**
- Los textos de la UI viven en las constantes de `packages/shared`, no escritos dentro de los componentes.
- Fechas con `lib/format` en `es-MX` y `America/Mexico_City`.
- Sin jerga en el panel ("Dirección de la nota", no "slug"). Ver §Voice de `DESIGN.md`.

## 9. Pruebas y comandos

```bash
pnpm --filter web dev          # desarrollo (D1/R2 locales vía platform proxy)
pnpm --filter web check        # svelte-check + tipos
pnpm --filter web lint         # ESLint + Prettier
pnpm --filter web test         # Vitest (componentes y utilidades)
pnpm --filter web test:e2e     # Playwright (Turnstile con clave de prueba)
```

> Ajusta los nombres si los scripts de `package.json` cambian; manda `package.json`.

- **Unitarias (Vitest):** formateadores, helper de errores, reconocimiento de URLs de embeds en el cliente, lógica de componentes.
- **E2E (Playwright):** login, crear y publicar una nota con portada y verla en público, crear un álbum, editar redes, y comprobar que un editor no ve las opciones de borrar.
- **axe** en las páginas públicas y en las pantallas principales del panel.

## 10. Una pantalla está terminada cuando

- [ ] Coincide con su entrada en `inventario-pantallas.md`: mismos endpoints, campos y errores.
- [ ] Pasó la autorrevisión con Taste Skill, Impeccable y, si hay movimiento, Emil Kowalski, y quedó registrada en el checkpoint.
- [ ] Tiene capturas en 375px y 1280px en su carpeta de evidencia.
- [ ] `scripts/frontend/check-tokens.sh` pasa: sin colores, fuentes ni medidas fuera de los tokens.
- [ ] Usa solo tokens de `DESIGN.md` y componentes de `ui/`.
- [ ] Funciona en 375px y en 1280px.
- [ ] Tiene los estados de carga, vacío, error y sin permiso.
- [ ] Se usa completa con teclado y pasa axe sin errores.
- [ ] `check`, `lint` y `test` pasan.
- [ ] Si es pública, Lighthouse móvil ≥ 90.

## 11. No hacer

- No usar `any`. Para lo desconocido, `unknown` + Zod.
- No duplicar tipos que se pueden inferir de `hc`, Drizzle o Zod.
- No enviar HTML desde el cliente: el editor manda el JSON de Tiptap.
- No construir URLs de imágenes a mano (usa `mediaUrl`), ni usar URLs `r2.dev`.
- No agregar dependencias pesadas al sitio público sin justificar el impacto en el bundle.
- No tocar `hooks.server.ts`, la CSP ni la configuración de auth sin que se pida.
- No registrar en consola tokens, cookies ni datos personales.
