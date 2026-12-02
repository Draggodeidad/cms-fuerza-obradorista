# Encargo T07 — reviewer (segunda revisión)

- Feature: 004-frontend-mvp
- ID: T07 (Contenido publicado y fachada de embeds)
- Rol: reviewer de contrato y de diseño (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `22792cdcbccfe64db5e4e0a6cecfd0546bbfa0fb`
- Rama: `feat/004-t07-content-view`
- HEAD a revisar: `ad35aea` (cambios desde la primera revisión: `fb1a573..ad35aea`)
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T07`
- Documentos: tarjeta T07, `spec.md` (CA-34, CA-43, CA-44, CA-56, CA-57, S-44), `plan.md`, ADR-0018, ADR-0020, ADR-0026, ADR-0036, `packages/server/src/content/render.ts`, `apps/web/AGENTS.md`, `DESIGN.md` (lectura, `card-news`, embeds), inventario (C-27; S-03, P-05), `docs/frontend/skills.md`, `specs/004-frontend-mvp/dispatch/T07-implementer-cambios.md` (lo pedido) y la primera revisión en `specs/004-frontend-mvp/checkpoints/T07-review.md`.
- Alcance de edición: **añade** al final de `specs/004-frontend-mvp/checkpoints/T07-review.md` una sección `## Segunda revisión` (heredoc entre comillas, `<<'EOF'`; no borres la primera) y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T07/review/`. Puerto 5207; ciérralo.

1. Skills del reviewer según `docs/frontend/skills.md`, un solo contexto, con `## Skills` en tu sección.
2. Corre Vitest, `check-tokens` y `FO_TASK=T07 pnpm --filter @fo/web test:e2e t07- t04-`. No corras `@red` (necesita red; ya pasó con `FO_NET=1`).
3. Verifica uno por uno los hallazgos bloqueantes de la primera revisión y los puntos a–f del encargo de cambios: **resuelto / no resuelto / parcial**, con prueba.
4. Revisa lo nuevo: ruta `dev/contenido` (SSR + hidratación, excluida de producción), selección Facebook `video.php`/`post.php` y validación de URL, carga de widgets de X tras el clic, fixture generado por `render.ts` con prueba de igualdad, `m.facebook.com` en `frame-src` (ADR-0026) y la excepción de enlaces en línea en `t04-catalog.e2e.ts` (que no abra un hueco para otros controles).

## Ya visto por el coordinador (verifícalo; amplía si hay más)
a. A 1280 las fachadas verticales (Instagram, TikTok) y la de Facebook ocupan todo el ancho de la columna: TikTok queda en ~650×1150 px. Los embeds verticales deberían tener un ancho máximo razonable y centrarse; compara con el tamaño que los proveedores usan en su iframe.
b. `apps/web/src/lib/content/demo-youtube.jpg` es una copia de una miniatura real de YouTube (un videoclip comercial) guardada en el repositorio. Valora si debe ser una imagen neutra generada localmente (derechos y tono del sitio), manteniendo que el HTML real use `i.ytimg.com`.
c. La imagen de figura del cuerpo se ve muy pequeña (≈ 120 px) frente a la portada: confirma si es la proporción que manda `DESIGN.md` o un error.

Clasifica: **bloqueante** (contrato, seguridad, `DESIGN.md`, accesibilidad, estado faltante, problema visual evidente) o **sugerencia**, con archivo:línea, reproducción y corrección. Veredicto explícito. Termina todo antes de avisar: `hc send t6g "T07 reviewer hecho: specs/004-frontend-mvp/checkpoints/T07-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
