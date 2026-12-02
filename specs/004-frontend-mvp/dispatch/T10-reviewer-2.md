# Encargo T10 — reviewer (segunda pasada, delta)

- Feature: 004-frontend-mvp
- ID: T10
- Rol: reviewer de contrato y de diseño (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `673a93bf7f45b092eab63bb7770b2a4a58fd7298` · Delta a revisar: `3cedd30..HEAD`
- Rama: `feat/004-t10-uploader`
- HEAD a revisar: `bc626e7`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T10`
- Documentos: tarjeta T10, `spec.md` (CA-37, S-51, S-52), `apps/web/AGENTS.md`, `DESIGN.md`, inventario (C-03; P-04, P-07, P-08, P-10), `packages/shared/src/schemas/media.ts`, `packages/server/src/modules/media/**`, `docs/frontend/skills.md`, y los encargos `T10-implementer.md` y `T10-implementer-cambios.md` en `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/`
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T10-review.md` (añade `## Segunda pasada` con un heredoc entre comillas, `<<'EOF'`; no borres la primera) y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T10/review/`. Puerto 5210; ciérralo.

1. Comprueba uno por uno los 5 hallazgos de tu primera pasada y los a–f del coordinador (en `T10-reviewer.md`).
2. Revisa el contrato nuevo como API de P-04, P-07, P-08 y P-10: `multiple`, `onuploaded`, `onbatchend`, `onfailure`, `onsessionexpired`; el esquema de `MediaItem` del componente frente a `@fo/shared/dto` (¿duplica uno existente?); nombre saneado; lotes que se cruzan; reintento dentro de un lote ya cerrado; revocación de URL.
3. Corre Vitest, `check-tokens` y `FO_TASK=T10 pnpm --filter @fo/web test:e2e t10-` (axe). Mira tus capturas a 375 y 1280.
4. `## Skills` de la segunda pasada, un solo contexto, con banner.

Clasifica: **bloqueante** o **sugerencia**, con archivo:línea y reproducción. Veredicto explícito. Termina todo antes de avisar: `hc send t6g "T10 reviewer hecho: specs/004-frontend-mvp/checkpoints/T10-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
