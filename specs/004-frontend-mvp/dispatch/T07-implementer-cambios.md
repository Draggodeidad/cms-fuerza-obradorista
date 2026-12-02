# Encargo T07 — implementer (cambios 1)

- Feature: 004-frontend-mvp
- ID: T07
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `fb1a573`
- Rama: `feat/004-t07-content-view`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T07`
- Alcance: el de `dispatch/T07-implementer.md` (misma lista). No toques `T07-review.md` (léelo entero).
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T07.md` (añade; cabecera al día)
- Coordinador: terminal `t6g`

Antes de editar relee `apps/web/AGENTS.md`, `DESIGN.md`, ADR-0020, ADR-0026 (CSP de embeds), S-44 y CA-34. Tres bloques con commit, sin parar entre ellos; avisa solo al final.

**Bloque 1 · activación en público (revisión, hallazgo 1)**
El plan (§Rutas) ya resuelve el mecanismo: las páginas públicas que muestran contenido con embeds (`notas/[slug]` de T31, `galeria/[slug]` de T33) llevan `csr = true`; la vista previa (T21) está en el panel. No hace falta una entrada de JS aparte.
1. Documenta el contrato en la cabecera de `article-view.svelte`: la página consumidora activa CSR; sin CSR (o sin JS) solo queda el enlace.
2. Demuéstralo con la ruta `/dev/ui`, que es SSR más hidratación, igual que esas páginas: con JavaScript desactivado, el HTML que sirve el servidor para la sección T07 muestra solo los enlaces (sin botones ni iframes); con JavaScript, la misma página hidrata y la fachada se activa. Hoy la prueba sin JS reproduce el marcado a mano: cámbiala por la página real.

**Bloque 2 · proveedores (revisión, hallazgo 2, y punto e)**
3. Facebook: `plugins/video.php` para las URL de video (`/videos/`, `/reel/`, `watch?v=`) y `plugins/post.php` para publicaciones. Comprueba con el parser qué variante llega.
4. X: según ADR-0020, al hacer clic se carga el script de widgets de `platform.twitter.com` (ya permitido en `script-src`) y se crea el tweet con su API (`twttr.widgets.createTweet`), que ajusta la altura. Si el script no carga o falla, queda el enlace y un mensaje breve (texto en `ui-text/content.ts`). Nada de X antes del clic.
5. Prueba con red real, etiquetada `@red` y excluida de la suite normal (`test.skip` si no hay red o sin `FO_NET=1`): una publicación pública real por proveedor (YouTube, Facebook publicación y video, Instagram, TikTok, X), con la CSP de la aplicación activa, comprueba que tras el clic no hay violaciones de CSP en la consola y que el iframe o widget carga. Córrela una vez y anota el resultado en el checkpoint; si tu entorno no tiene red, dilo y sigue (no es bloqueo).
6. (e) La demostración de `/dev/ui` usa HTML producido por el `render.ts` real (`packages/server/src/content/render.ts`), no escrito a mano: guárdalo como fixture dentro de `lib/content/` con una prueba Vitest que falle si el fixture deja de coincidir con la salida de `renderContent` (todos los nodos, marcas, imagen con pie y crédito, los 5 embeds). Si importar `render.ts` desde `apps/web` no es posible sin tocar archivos fuera de alcance, bloqueo.

**Bloque 3 · diseño de lectura (a–d, f del coordinador)**
7. (a) Fachada como tarjeta del sistema (superficie, borde y radio de `DESIGN.md`), no bloque negro a todo lo ancho: marca o icono del proveedor, el texto una sola vez (botón «Ver …»; el enlace a la original en texto secundario, que pasa a «Abrir en …» al activarse), y para YouTube la miniatura de `i.ytimg.com` visible (S-44).
8. (b) Proporción por proveedor: 16:9 YouTube y Facebook video; vertical (9:16 o la que use el proveedor) para TikTok, reels de Instagram y Facebook; Instagram publicación y X sin proporción fija (altura del contenido, sin salto de diseño al activar en lo posible: reserva un mínimo razonable). Con tokens.
9. (c) Los enlaces del cuerpo vuelven a ser en línea (WCAG 2.5.8 exceptúa los enlaces en texto): sin `inline-flex` ni 44 px.
10. (d) Ritmo de listas: el `li` no lleva el margen de párrafo; espacio entre ítems menor que entre párrafos, según la escala de `DESIGN.md`.
11. (f) Sin `aspect-ratio`, `min-height` ni medidas literales fuera del sistema; si falta un token, decláralo en el componente a partir de los existentes y dilo en el checkpoint.
12. Capturas a 375 y 1280: lectura completa (con portada y crédito), fachadas de los 5 proveedores antes del clic, activadas (simuladas) y sin JS. Míralas todas.

Verificación: `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T07 pnpm --filter @fo/web test:e2e t07- && scripts/frontend/screenshots.sh T07 && scripts/frontend/screenshots.sh T07 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T07.md && pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`. Commits en español sin `Co-authored-by`; árbol limpio salvo `T07-review.md`; puerto 5207 cerrado. «Bloqueado» solo por un archivo fuera de alcance, red (salvo el punto 5) o permiso. Aviso: `hc send t6g "T07 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T07.md"`.
