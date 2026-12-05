# Encargo T10 — reviewer

- Feature: 004-frontend-mvp
- ID: T10 (Compresión y subida de imágenes)
- Rol: reviewer de contrato y de diseño (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `673a93bf7f45b092eab63bb7770b2a4a58fd7298`
- Rama: `feat/004-t10-uploader`
- HEAD a revisar: `3cedd30`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T10`
- Documentos: tarjeta T10, `spec.md` (CA-37, CA-43, CA-44, CA-56, CA-57, S-51, S-52), `plan.md`, `apps/web/AGENTS.md`, `DESIGN.md`, inventario (C-03; P-04, P-07, P-08, P-10), `docs/api/**` (medios), `packages/shared/src/schemas/media.ts`, `packages/server/src/modules/media/**`, `docs/frontend/skills.md` y `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T10-implementer.md`
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T10-review.md` y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T10/review/` (esa ruta exacta). Puerto 5210; ciérralo.

1. Skills del reviewer según `docs/frontend/skills.md` (Taste Skill, Impeccable, `emil-design-eng` y `review-animations`), un solo contexto, con banner y `## Skills`.
2. Corre Vitest, `check-tokens` y `FO_TASK=T10 pnpm --filter @fo/web test:e2e t10-` (axe). La VB la corrió el coordinador en verde (00:24 CST).
3. **Contrato:** campos y límites frente a `mediaUploadSchema` y al servicio (413, 415, 400, 429, 401, red), respuesta 201 frente a `MediaItem`, uso de `mapFailure` y de `hc.$url()`. ¿Pueden usarlo sin modificarlo P-04 (una imagen), P-07 (lote que después se asocia al álbum), P-08 y P-10? Texto alternativo y crédito: ¿dónde se piden?
4. **Compresión:** orientación, metadatos, tamaños, transparencia y fondo, imagen menor que 400, panorámicas, archivo corrupto, 0 bytes, HEIC (S-52), memoria con fotos de 12 MP y lotes de 30.
5. **Cola:** cancelar en cada fase, reintentar, desmontar, el mismo archivo dos veces, carreras entre `generation`, `active` y `decoding`.

## Ya visto por el coordinador (no lo repitas; amplía si hay más)
a. La barra de progreso es un `<progress>` nativo sin tokens: en las capturas se ve gris y vacía; existe `ui/progress`. b. Sin aviso de lote terminado (P-07 asocia los `id` al acabar el lote): solo `onuploaded` por archivo, sin errores ni cancelaciones. c. Cada entrada guarda un `ImageData` de la miniatura (~0,5 MB por foto en memoria). d. La respuesta 201 se convierte con `as MediaItem`, sin esquema. e. El E2E de compresión importa el módulo fuente desde la página, lo que en T03 provocó recargas de Vite. f. La zona de soltar no cambia al arrastrar encima ni dice qué tipos acepta.

Clasifica: **bloqueante** (contrato, `DESIGN.md`, accesibilidad, estado faltante, problema visual evidente) o **sugerencia**, con archivo:línea, reproducción y corrección. Veredicto explícito. Termina todo antes de avisar: `hc send t6g "T10 reviewer hecho: specs/004-frontend-mvp/checkpoints/T10-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
