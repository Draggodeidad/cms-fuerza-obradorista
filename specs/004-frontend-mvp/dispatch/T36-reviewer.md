# Encargo T36 — reviewer

- Feature: 004-frontend-mvp
- ID: T36 (Guía del panel)
- Rol: reviewer (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `f58fd46`
- Rama: `feat/004-t36-admin-guide`
- HEAD a revisar: `2bbef79`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T36`
- Documentos: `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T36-implementer.md`, `spec.md` (CA-55), `packages/shared/src/ui-text/**`, las rutas del panel en `apps/web/src/routes/admin/**` y `apps/web/src/lib/components/admin/**`. Sin UI nueva: no leas `DESIGN.md` ni skills de diseño.
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T36-review.md` (heredoc entre comillas, `<<'EOF'`). Sin commits.

**Ritmo de cuota:** sin E2E ni builds. El coordinador ya comprobó `check-guide.mjs` (secciones, imágenes, texto alternativo, términos vetados como palabra completa y fuera de código) y leyó la guía.

1. **Exactitud (lo principal):** para cada texto en negritas de `docs/guia-del-panel.md`, confirma que existe en `ui-text` (o en el componente que lo muestra) y que el paso describe lo que la pantalla hace de verdad: orden de los pasos, quién puede hacerlo (admin/editor, según los gates y el código), mensajes y límites (12–128 caracteres, 5 MiB, formatos, «al menos una foto con texto alternativo» para publicar un álbum, quién puede borrar imágenes, último admin activo). Lista cada discrepancia con la línea de la guía y la fuente.
2. Pasos que falten para una tarea habitual del equipo (p. ej. editar una nota publicada, reordenar fotos de un álbum, cambiar la portada) y jerga no explicada.
3. Mira las 8 capturas de `docs/guia-del-panel/`: que muestren lo que dice el paso y que no haya datos personales reales.

Clasifica: **bloqueante** (paso incorrecto que haría fallar a quien lo siga) o **sugerencia**, con línea y fuente. Veredicto explícito. Al terminar: `hc send t6g "T36 reviewer hecho: specs/004-frontend-mvp/checkpoints/T36-review.md"`. Sin subagentes, sin push, sin cambiar permisos.
