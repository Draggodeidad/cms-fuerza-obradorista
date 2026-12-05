# FEATURE — revisión transversal, segunda pasada

Inicio: 2026-12-05 00:49 CST (America/Mexico_City). Worktree y HEAD verificados: e805f58, HEAD separado. Concord: solapamientos de directorio, archivos distintos.

Estado: revisión en curso.

Actualización 2026-12-05 00:49 CST (America/Mexico_City): inventario de HTML, rutas y guardas realizado; compilación iniciada.

Compilación 2026-12-05 00:50 CST (America/Mexico_City): pnpm --filter @fo/web build, salida 0.

## Estado y veredicto

**Veredicto: aprobado con límites.** No se hallaron defectos bloqueantes en el alcance revisado; se conservan dos sugerencias. No se inspeccionaron exhaustivamente todas las capturas, dependencias ni pruebas de cada CA. No se modificó código ni configuración; único archivo creado: este handoff. Sin commits ni push. T59 y T61 no revisadas.

## 1. Seguridad transversal

Examinado: búsqueda `rg` de `{@html`, `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `DOMParser`; `content-body.svelte`, `article-view.svelte`, cargas públicas de inicio, nota y layout, vista previa, `packages/server/src/content/render.ts`, servicios públicos de notas y configuración, `hooks.server.ts`, `lib/server/csp.ts`, `vite.config.ts`, guardas `admin/**/+layout.server.ts`, `read-session.ts`, `dev/ui/+page.ts`, `t06-seo` y `t06-error`. `{@html}` aparece solo en ContentBody; recibe HTML de contenido de notas, configuración y vista previa; el servidor genera HTML mediante `renderContent` con esquema cerrado y escape. El editor usa DOMParser para limpieza, no como inserción directa. CSP base en `vite.config.ts`, ampliada por superficie en `csp.ts`; la sesión se lee por petición y los grupos de panel inspeccionados tienen guardas. La vista previa obtiene la nota mediante API autenticada en el navegador. Las rutas de prueba inspeccionadas devuelven 404 fuera de DEV. No se hizo prueba HTTP independiente de todas las rutas ni auditoría completa de API/cookies.

**Sugerencia, deducida — exceso de datos públicos:** `apps/web/src/routes/(public)/+layout.server.ts:13` entrega el objeto `settings` completo en todas las páginas; `packages/server/src/modules/settings/public-repository.ts:7` incluye, entre otros, HTML de privacidad y de presentación, contacto y configuración de portada aunque la mayoría de páginas no los necesitan. Reproducir inspeccionando los datos serializados de una página pública y comparándolos con los campos usados por su layout; proyectar los campos mínimos en cada carga. Son campos de configuración pública; no se comprobó exposición de datos privados.

La miniatura YouTube se solicita a `i.ytimg.com` antes del clic (`packages/server/src/content/render.ts:46`): excepción S-44 explícita en la spec, aunque la redacción de `apps/web/AGENTS.md` dice que no se carga nada de terceros. No se considera defecto sin resolver esa contradicción documental.

Build `pnpm --filter @fo/web build`: salida 0. Búsqueda por patrones de correo, claves privadas, `sk_live_` y `api_key` en `.svelte-kit/output/client` y evidencia textual (md/json/log): cero archivos coincidentes. Esto no demuestra ausencia de todos los secretos ni cubre imágenes; no se inspeccionaron visualmente las capturas ni el bundle del servidor. No se imprimieron credenciales.

## 2. Constitución

Examinado: `git diff main...HEAD -- '**/package.json'`, plan líneas 113–120, ADR-0031, búsqueda dirigida de texto literal en rutas, CSP, y tabla de evidencia CA-43–57. Pila principal documentada en plan y ADR-0031; no se completó una comprobación de cada dependencia contra todos los ADR. La búsqueda de texto literal fue limitada y no demuestra ausencia de textos fuera de shared. Accesibilidad y presupuesto: se consultó evidencia T37, sin ejecutar axe ni Lighthouse; límites descritos allí. No hay conclusión exhaustiva.

## 3. Coherencia

Examinado: búsquedas `Intl.DateTimeFormat`, `toLocaleDateString`, `formatDate`, errores, `localStorage` y `toast`, más exportaciones de `lib/format`, `lib/api-client` y `lib/drafts`. Se identificaron helpers centrales de fechas, errores y borradores; no se completó el inventario de exportaciones sin uso ni la comparación de subida y toasts. Sin hallazgo confirmado en lo examinado.

## 4. Trazabilidad

Examinado: tabla CA-1–57 de `tasks.md` líneas 982–1000, criterios en `spec.md`, tabla CA-43–57 y límites de `docs/frontend/evidencia.md`, y checkpoint T56. La tabla asigna todos los números; no se cotejó cada prueba individual con su criterio, por lo que la cobertura real no queda acreditada por esta revisión.

**Sugerencia, reproducida por lectura — evidencia desactualizada:** `docs/frontend/evidencia.md:71` afirma que D5/D6 impiden acreditar retorno de foco y que las pruebas están aisladas como `fixme`; `checkpoints/T56.md:25` registra 41 aprobadas y `:26` 20 repeticiones aprobadas tras la corrección. Reproducir leyendo ambos documentos; actualizar la evidencia con resultados integrados de T56 y conservar los límites que aún correspondan. No se ejecutaron esas pruebas aquí.

## Registro de comandos y límites

- Inicio, búsquedas, lecturas de instrucciones, `pwd`, `git rev-parse` y `git status`: 00:49 CST; worktree correcto, HEAD separado `e805f58`.
- `git diff --stat main...HEAD`, `git log --oneline main..HEAD`, búsquedas de HTML, guardas, rutas y servicios: 00:49 CST; inventario parcial. Una búsqueda inicial usó rutas inexistentes de configuración; se identificó después `apps/web/vite.config.ts`.
- `pnpm --filter @fo/web build`: 00:50 CST, correcto; búsquedas limitadas de indicadores sensibles: cero archivos coincidentes.
- Búsquedas dirigidas de duplicación, dependencias, criterios y evidencia: 00:50 CST; hallazgos y límites arriba.
- No se ejecutaron suite E2E completa ni Lighthouse, conforme al encargo.

Dudas abiertas: verificar proyección de todos los loads, todas las cookies y rutas, imágenes y logs de evidencia, dependencias y textos completos, duplicación y exportaciones, y correspondencia real de cada CA con sus pruebas. Estos puntos quedan como límites de la aprobación.

## Complemento: inventario de cargas y rutas de prueba

Actualización: 2026-12-05 00:51 CST (America/Mexico_City), obtenida con `scripts/sdd/now.sh`. Se enumeraron con `rg --files` todos los `+page.server.ts`, `+layout.server.ts` y `+page.ts` de `(public)` y vista previa, y se leyeron con `nl -ba`; se contrastaron DTOs y servicios públicos (`packages/shared/src/schemas/public.ts`, `packages/server/src/public/index.ts`, servicios públicos de notas, álbumes, ajustes y redes). No se ejecutaron pruebas ni otro build.

Los objetos públicos anidados tienen estas formas: **settings** contiene nombre, lema, portada, presentación, datos de contacto público, aviso de privacidad, SEO, medios y fecha de actualización; **media** incluye ID de medio, URL, miniatura, dimensiones, alt y crédito; **socialLinks** incluye ID de enlace, plataforma, etiqueta, identificador público, URL y orden; **resumen de nota** incluye slug, título, extracto, portada, categoría, destacado y fechas; **resumen de álbum** incluye slug, título, descripción, portada, fecha, lugar y fechas de publicación/actualización. Los IDs de medios y redes son internos de esos recursos, no IDs de usuarios. `contactEmail` es el correo de contacto destinado al sitio público, no correo de cuenta.

| Archivo relativo a `apps/web/src/routes/` | Campos devueltos; evaluación |
|---|---|
| `(public)/+layout.server.ts` | `settings`, `socialLinks`, `canonical`; en error de ruta desconocida settings null y redes vacías. Solo datos públicos, aunque sobredimensionados como se señaló. |
| `(public)/+page.server.ts` | `home` (settings, featuredPost, recentPosts, latestAlbums, socialLinks), `jsonLd`; datos públicos. |
| `(public)/[...path]/+page.server.ts` | No devuelve datos: 404. |
| `(public)/aviso-de-privacidad/+page.server.ts` | `notice` (contentHtml, updatedAt), `seo`, `jsonLd`; públicos. |
| `(public)/galeria/+page.server.ts` | `result` (items de álbum publicados y paginación), `totalPages`, `canonical`, `previous`, `next`, `seo`, `jsonLd`; públicos. |
| `(public)/galeria/+page.ts` | No hay load ni datos devueltos; configura `csr = false`. |
| `(public)/galeria/[slug]/+page.server.ts` | `album` publicado (resumen y fotos con media, caption y sortOrder), `eventDateLabel`, `seo`, `jsonLd`; públicos. |
| `(public)/notas/+page.server.ts` | `categories` (slug, name), `result` (resúmenes publicados y paginación), `category`, `totalPages`, `canonical`, `previous`, `next`, `seo`, `jsonLd`; públicos. |
| `(public)/notas/+page.ts` | No hay load ni datos devueltos; `csr = false`. |
| `(public)/notas/[slug]/+page.server.ts` | `kind`, `post` publicado (resumen, contentHtml, seoTitle, seoDescription), `related`, `seo`, `jsonLd`, `canonical`; públicos. Un slug antiguo redirige, no devuelve borrador. |
| `(public)/notas/[slug]/+page.ts` | No hay load ni datos devueltos; `csr = false`. |
| `(public)/t06-error/+page.server.ts` | En producción 404; en desarrollo lanza 500, sin objeto de datos. |
| `(public)/t06-seo/+page.server.ts` | En producción 404; en desarrollo `seo` y `jsonLd` de prueba. |
| `admin/(session)/(sin-marco)/notas/[id]/vista-previa/+page.server.ts` | `settings` proyecta siteName, tagline, contactEmail, contactPhone, contactAddress; `socialLinks` proyecta id, platform y url. Son datos públicos. |

La vista previa hereda el layout de sesión `admin/(session)/+layout.server.ts:14`, que devuelve al cliente autenticado `user` (ID, nombre, correo de cuenta, rol y estado de gates) y `step`; son datos no públicos del usuario autenticado, destinados al panel. Su página obtiene el detalle de la nota, incluso un borrador, por API administrativa en `+page.svelte:32–36`: también es dato no público, limitado al acceso autenticado y autorizado por la API. No se halló un load público que devuelva correos de cuentas, roles, IDs de usuarios o borradores; esto se basa en las proyecciones y servicios revisados, no en una prueba HTTP de autorización.

**Rutas de prueba en producción:** el manifiesto compilado las incluye, pero no son accesibles como páginas funcionales: `/dev/ui` lanza 404 en `apps/web/src/routes/dev/ui/+page.ts:4` cuando `import.meta.env.DEV` es falso; `t06-error` y `t06-seo` hacen lo mismo en sus `+page.server.ts:5` y `:4`. La salida del build existente confirma `error(404)` incondicional para ambos `t06-*` en sus módulos compilados. En `/dev/ui` la conclusión proviene de la guarda de fuente compilada para producción; no se hizo petición HTTP independiente. La guarda es de ruta, no implica que los recursos de demostración estén ausentes del bundle.
