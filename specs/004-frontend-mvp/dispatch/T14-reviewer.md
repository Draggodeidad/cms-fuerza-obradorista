# Encargo T14 — reviewer

- Feature: 004-frontend-mvp
- ID: T14 (Estado editorial: transiciones, requisitos y dirección)
- Rol: reviewer de contrato y de diseño (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `d9649be`
- Rama: `feat/004-t14-editorial`
- HEAD a revisar: `9bd1b53`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T14`
- Documentos: tarjeta T14, `spec.md` (CA-41, CA-43, CA-44, CA-56, CA-57), `plan.md` (§Diseño), `docs/api/posts.md` y `docs/api/albums.md` (transiciones, `missing[]`, `INVALID_TRANSITION`, `SLUG_TAKEN`, redirecciones de slug de notas publicadas), `packages/shared/src/schemas/**` (regex del slug), `apps/web/AGENTS.md`, `DESIGN.md` (badges, avisos, campos), inventario §2 y P-04/P-07 en lo editorial, `docs/frontend/skills.md` y `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T14-implementer.md`.
- **Corrección del coordinador al encargo:** el encargo pedía avisar de que cambiar la dirección de algo publicado rompe enlaces. Para las **notas** es falso: `docs/api/posts.md` crea una redirección (`post_slug_redirect`). Comprueba que la ayuda de nota y la de álbum digan lo que hace cada API.
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T14-review.md` (escríbelo con un heredoc entre comillas, `<<'EOF'`, para no perder el código) y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T14/review/` (esa ruta exacta). Puerto 5214; ciérralo.

1. Skills del reviewer según `docs/frontend/skills.md`, un solo contexto, con banner y `## Skills`.
2. Corre Vitest, `check-tokens` y `FO_TASK=T14 pnpm --filter @fo/web test:e2e t14- --workers=2` (axe).
3. **Contrato:**
   - transiciones válidas por estado para notas y álbumes, con las confirmaciones de T09 (`confirm-dialog`/`destructive-dialog` sin modificar);
   - `INVALID_TRANSITION` y `EDIT_CONFLICT` con el `message` del servidor; estado ocupado;
   - `missing[]` de cada API traducido a enlaces que llevan el foco al campo;
   - slug: regex compartida (no copiada), `SLUG_TAKEN` asociado al campo y «Generar del título».
   Revisa la API pública de los componentes como la usarán T19, T20, T22 y T23.
4. **Diseño** frente a `DESIGN.md` en 375 y 1280: jerarquía, badges, panel de requisitos, campo con prefijo, foco, anuncio, ≥ 44 px y sin desborde.

## Ya visto por el coordinador (verifícalo; amplía si hay más)
a. La demostración muestra «Antes de publicar» con una nota **publicada** y mezcla requisitos de álbum («Agrega al menos una foto») con los de nota. Confirma que el panel solo aparece con `missing[]` de un intento fallido y que cada tipo muestra los suyos.
b. El panel es un bloque rojo con ~52 px entre enlaces; valora `DESIGN.md` (aviso frente a error) y el ritmo de la lista. Hay ~70 px vacíos entre la barra de transiciones y el panel.
c. Sobre «Dirección de la nota» hay un campo de texto vacío sin etiqueta visible (¿el título de la demostración?).
d. El prefijo `/notas/` va suelto fuera del campo y el badge «Publicada» se ve muy pequeño junto a los botones.

Clasifica: **bloqueante** (contrato, seguridad, `DESIGN.md`, accesibilidad, estado faltante, problema visual evidente) o **sugerencia**, con archivo:línea, reproducción y corrección. Veredicto explícito. Termina todo antes de avisar: `hc send t6g "T14 reviewer hecho: specs/004-frontend-mvp/checkpoints/T14-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
