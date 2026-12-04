# Encargo T35 — implementer

- Feature: 004-frontend-mvp
- ID: T35 (S-09, S-10 y S-11: sitemap, robots y RSS)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `58c69d0`
- Rama: `feat/004-t35-feeds`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T35`
- Documentos (solo lectura): `specs/004-frontend-mvp/spec.md`, `plan.md` (§Árbol de rutas, §Datos por superficie, §CSP y cabeceras, §Catálogo de componentes, §Pruebas, §Protocolo de diseño en tres capas, §Propiedad de archivos), tarjeta T35 (abajo), `docs/constitution.md`, `docs/adr/0026*.md`, `docs/adr/0036*.md`, `docs/frontend/inventario-pantallas.md` (S-09, S-10, S-11), `packages/server/src/public/index.ts` (`listSitemapEntries`, `listRssItems`, `getSiteSettings`), `scripts/deploy-smoke.mjs` y sus pruebas, `docs/adr/` sobre `noindex`/robots, `apps/web/AGENTS.md`, `docs/frontend/herramientas.md` (sin UI: no hace falta leer `DESIGN.md` ni las skills)
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - `apps/web/src/routes/(feeds)/**`
  - `apps/web/static/robots.txt`
  - `scripts/deploy-smoke.mjs`
  - `scripts/deploy-smoke.test.mjs`
  - `scripts/deploy-http.test.mjs`
  - `apps/web/e2e/t35-*.e2e.ts`
  - `specs/004-frontend-mvp/checkpoints/T35.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T35`
  - `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T35 pnpm --filter @fo/web test:e2e t35-`
  - `pnpm test:deploy` y `node --test scripts/deploy-smoke.test.mjs scripts/deploy-http.test.mjs`
  - `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`, una vez al final
  - **Ritmo de cuota (2026-12-04):** no corras la suite E2E completa (la corre el coordinador al integrar). Filtra las salidas (`| tail -n 40` o `grep -E 'passed|failed|✘'`).
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T35.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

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

## Criterios de aceptación (texto de spec.md)

- **CA-24 (S-09 · T35)** — `/sitemap.xml` válido con `listSitemapEntries()`. · Verificación: `pnpm --filter @fo/web test:e2e t35`.
- **CA-25 (S-10 · T35)** — `robots.txt` estático: `Disallow: /` para `*` y acceso solo para los bots de vista previa de S-33, con `/admin` y `/api` bloqueados también para ellos. `deploy-smoke` acepta exactamente esa política y rechaza cualquier otra apertura. · Verificación: `pnpm test:deploy`.
- **CA-26 (S-11 · T35)** — `/notas/rss.xml` válido (RSS 2.0, textos escapados). · Verificación: `pnpm --filter @fo/web test:e2e t35`.
- **CA-52** — `X-Robots-Tag: noindex` en toda respuesta. · `pnpm test:deploy`.

Supuestos de la spec que aplican:

| S-33 | `robots.txt` permite solo `facebookexternalhit`, `Facebot`, `Twitterbot` y `WhatsApp` (menos `/admin` y `/api`); el resto sigue con `Disallow: /`. `noindex` no cambia. **Decisión del usuario.** Con dominio se sustituye por la política de §18.3. | — | T35 |

## Instrucciones

- **Antes de escribir código**, lee completos `apps/web/AGENTS.md` y las secciones citadas.
- **Sitemap (S-09):** `(feeds)/sitemap.xml/+server.ts` con `listSitemapEntries()`; XML 1.0 `urlset` válido, `loc` y `lastmod` (ISO), escape XML de `& < > " '`; `Content-Type: application/xml; charset=utf-8`; válido aunque no haya notas.
- **RSS (S-11):** `(feeds)/notas/rss.xml/+server.ts` con `listRssItems()` y `getSiteSettings()`; RSS 2.0 válido (`channel` con `title`, `link`, `description`, `language=es-MX`, `lastBuildDate`; `item` con `title`, `link`, `guid isPermaLink`, `description`, `pubDate` RFC 822); textos escapados (prueba con `&`, `<` y `]]>`); `Content-Type: application/rss+xml; charset=utf-8`; vacío válido.
- **Sin** ruta de SvelteKit para `/robots.txt` (chocaría con el estático).
- **robots.txt (S-33, CA-25):** `apps/web/static/robots.txt` permite solo `facebookexternalhit`, `Facebot`, `Twitterbot` y `WhatsApp`, cada uno con `Disallow: /admin` y `Disallow: /api`; `User-agent: *` sigue con `Disallow: /`. `noindex` no cambia (CA-52).
- **`deploy-smoke` (CA-25):** acepta **exactamente** esa política y rechaza cualquier otra apertura. Pruebas en `scripts/deploy-smoke.test.mjs`/`deploy-http.test.mjs` que fallen con: un bot no listado permitido, `/admin` o `/api` abiertos para un bot de vista previa, `Allow: /` para `*`, falta de `X-Robots-Tag: noindex`, y orden o mayúsculas que cambien el sentido. Corre `pnpm test:deploy` y `node --test scripts/deploy-smoke.test.mjs scripts/deploy-http.test.mjs`.
- E2E `t35-*.e2e.ts` que validen el XML de sitemap y RSS (parseo, escape, `Content-Type`, `X-Robots-Tag`) y `robots.txt`.
- Es una regla de seguridad del despliegue: en el checkpoint, lista cada ruta que queda abierta y para quién.
- Sin módulo `ui-text`: el canal RSS toma título y descripción de `getSiteSettings()`.
- Puerto 5235 (preview 5435) con `scripts/frontend/dev.sh T35`; ciérralo al terminar. Sin capturas (no hay UI).
- **Trabaja por bloques con commit y no pares entre ellos.** **No envíes avisos intermedios:** avisa solo al final; «bloqueado» únicamente si necesitas un archivo fuera de alcance, red o un permiso. Si una prueba falla, busca primero la causa en tu propio diff.
- Checkpoint al iniciar y después de cada avance: añade, no reescribas (heredoc entre comillas, `<<'EOF'`); `## Skills` con tabla completa en el último commit si aplica.
- Prohibido `package.json`, `pnpm-lock.yaml`, `DESIGN.md`, `AGENTS.md`, `packages/server/**`, `packages/db/**`, el resto de `packages/shared/**` y los componentes de otras tareas. Un hueco de la API o del lector público es un **bloqueo**.
- Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox. No imprimas `.dev.vars` ni cookies.
- Al terminar o bloquearte: `hc send t6g "T35 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T35.md"`.
