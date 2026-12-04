# Encargo T35 — reviewer

- Feature: 004-frontend-mvp
- ID: T35 (S-09, S-10 y S-11: sitemap, robots y RSS)
- Rol: reviewer (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `58c69d0`
- Rama: `feat/004-t35-feeds`
- HEAD a revisar: `a7e7f71`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T35`
- Documentos: tarjeta y reglas en `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T35-implementer.md`, `spec.md` (CA-24, CA-25, CA-26, CA-52, S-33), `packages/server/src/public/index.ts` (`listSitemapEntries`, `listRssItems`, `getSiteSettings` y sus tipos), `docs/operacion/despliegue.md` (sección del smoke). Sin UI: no leas `DESIGN.md` ni las skills de diseño.
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T35-review.md` (heredoc entre comillas, `<<'EOF'`). Puerto 5235; ciérralo. Sin commits.

**Ritmo de cuota:** no corras la suite E2E completa. Filtra las salidas (`| tail -n 40` o `grep -E 'passed|failed|✘'`).

1. Corre `pnpm test:deploy`, `node --test scripts/deploy-smoke.test.mjs scripts/deploy-http.test.mjs` y `FO_TASK=T35 pnpm --filter @fo/web test:e2e t35- --workers=2`.
2. **Seguridad del despliegue (CA-25, lo principal):** `robots.txt` y `deploy-smoke` coinciden exactamente con S-33. Comprueba que el smoke **rechaza** (con prueba existente o reproduciéndolo a mano con la función exportada o un servidor falso): un bot no listado permitido, `/admin` o `/api` abiertos para un bot de vista previa, `Allow: /` para `*`, falta de `Disallow: /` para `*`, mayúsculas/orden que cambien el sentido, líneas extra, comentarios o BOM. Y que **acepta** variaciones inocuas que de verdad deban aceptarse (CRLF, comentarios `#`), sin abrir nada. Revisa también que el smoke siga exigiendo `X-Robots-Tag: noindex` (CA-52). El nombre `blocksAllRobots` ya no describe lo que hace: sugerencia, no bloqueo.
3. **XML (CA-24, CA-26):** sitemap `urlset` y RSS 2.0 válidos; escape de `& < > " '`; ¿qué pasa con caracteres de control no permitidos en XML 1.0 (U+0000–U+0008, U+000B, U+000C, U+000E–U+001F) en un título o descripción? Mira si los esquemas del servidor ya los impiden; si no, reprodúcelo (nota propia creada por la API de admin con sesiones `e2e/.auth/*.json` y borrada al terminar) y clasifícalo. `Content-Type` correctos; vacío válido; `pubDate` RFC 822; `lastBuildDate`; `guid isPermaLink`; enlaces absolutos (de dónde salen `item.url` y `PUBLIC_SITE_URL`).
4. Sin ruta de SvelteKit para `/robots.txt`.

Clasifica: **bloqueante** o **sugerencia**, con archivo:línea, reproducción y corrección; distingue lo reproducido de lo deducido. Veredicto explícito. Al terminar: `hc send t6g "T35 reviewer hecho: specs/004-frontend-mvp/checkpoints/T35-review.md"`. Sin subagentes, sin push, sin cambiar permisos.
