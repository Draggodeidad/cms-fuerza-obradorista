# Encargo T07 — implementer (cambios, ronda 2)

- Feature: 004-frontend-mvp
- ID: T07 (Contenido publicado y fachada de embeds)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Rama: `feat/004-t07-content-view`
- HEAD de partida: `ad35aea`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T07`
- Revisión: `specs/004-frontend-mvp/checkpoints/T07-review.md`, sección «Segunda revisión» (sin seguimiento; no la incluyas en commits)
- Alcance: el mismo de `dispatch/T07-implementer-cambios.md` (incluidas las ampliaciones a `dev/contenido`, `vite.config.ts`, `t03-csp.e2e.ts` y `t04-catalog.e2e.ts`).
- Coordinador: terminal `t6g`

## Cambios pedidos (verificados por el coordinador)

1. **Tamaño de las fachadas e iframes** (bloqueante 1). Hoy todas ocupan la columna entera; a 1280 TikTok mide ~650×1150. Video 16:9 (YouTube y videos de Facebook) sigue a todo el ancho de la columna. Vertical 9:16 (TikTok, reels) con ancho máximo ~360 px y centrado. Publicaciones (Facebook `post.php`, Instagram, X) con ancho máximo ~550 px y centradas (el máximo que usan esos proveedores). La reserva de alto se mantiene igual antes y después del clic (sin salto). Medidas en variables locales derivadas de tokens, como ya hiciste, y que `check-tokens` pase. A 375 todo cabe sin desborde.
2. **Estilo de la fachada: corrijo mi encargo anterior.** El punto 7(a) pedía «tarjeta del sistema, no bloque negro», pero `DESIGN.md` (componente `embed-facade` y la línea de «Fachada de publicación insertada») manda fondo `ink`, texto `paper`, `rounded.md` y `padding` 16 px. Gana `DESIGN.md`. Aplica ese componente y conserva lo que sí resolvía la ronda anterior: marca o icono del proveedor, el texto una sola vez en el botón «Ver …», el enlace a la original como texto secundario («Abrir en …» al activarse) y la miniatura de YouTube visible. Revisa el contraste de foco, botón y enlace sobre `ink` (axe y a ojo).
3. **Excepción de la prueba de objetivos** (bloqueante 2). En `t04-catalog.e2e.ts` excluye solo los `a[href]` en línea **sin** atributo `role` (o con `role="link"`). Añade un caso negativo: inyecta en un párrafo del catálogo un `<a href="#" role="button">` pequeño y comprueba que `expectTargets` lo reporta.
4. **Miniatura de demostración.** Sustituye `demo-youtube.jpg` (copia de una miniatura comercial) por un marcador neutro generado localmente (por ejemplo, un PNG o SVG plano con los colores del sistema y la marca del proveedor), y úsalo en capturas y demostración interceptando `i.ytimg.com`. El HTML real de `render.ts` sigue apuntando a `i.ytimg.com`. Borra el JPG. Las capturas no deben mostrar el videoclip.
5. **Figura del cuerpo.** Usa un marcador de tamaño realista (p. ej. 1200×800) para que las capturas muestren la composición real de una imagen en el cuerpo. No cambies el CSS para ampliar imágenes pequeñas.

## Pruebas
- `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T07 pnpm --filter @fo/web test:e2e t07- t04- && scripts/frontend/screenshots.sh T07 && scripts/frontend/screenshots.sh T07 --check`
- `FO_TASK=T07 pnpm --filter @fo/web test:e2e --workers=4` (suite completa, una vez al final) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- **Mira cada captura** a 375 y 1280 (fachadas de los 5 proveedores, activadas y sin JS) antes de entregar.

## Reglas
- Commits acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Checkpoint: añade, no reescribas; actualiza `## Skills`. Árbol limpio salvo `T07-review.md` y `evidence/T07/review/` (no son tuyos).
- No pares entre cambios; «bloqueado» solo si necesitas un archivo fuera de alcance, red o un permiso.
- Al terminar o bloquearte: `hc send t6g "T07 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T07.md"`.
