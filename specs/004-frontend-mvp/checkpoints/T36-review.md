# T36 — Checkpoint de reviewer

- Fecha: 2026-12-04 17:37 CST (America/Mexico_City)
- Feature: 004-frontend-mvp
- Tarea: T36
- Rol: reviewer
- Estado: hecho
- Rama: `feat/004-t36-admin-guide`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T36`
- Commit base: `f58fd46`
- Último commit revisado: `2bbef79`
- Terminal Herdr: desconocida · Sesión Codex: desconocida

## Veredicto: cambios

### Hallazgos

1. **Bloqueante — `docs/guia-del-panel.md:21-22`: falta avanzar después de escanear la clave.** Al seguir los pasos, la persona busca dónde escribir el código mientras sigue en la pantalla del código QR. `apps/web/src/lib/components/admin/two-factor/enrollment.svelte:220` muestra el QR en el paso 2 y exige tocar `Continuar` para pasar al formulario del paso 3 (líneas 249-256). Indicar que toque **Continuar** después de escanear o copiar la clave.
2. **Bloqueante — `docs/guia-del-panel.md:51`: el requisito de publicación del álbum es incompleto.** Con dos fotos, una con texto alternativo y otra sin él, seguir «agrega al menos una foto con texto alternativo» no permite publicar. `packages/server/src/modules/albums/service.ts:264` exige al menos una foto y valida texto alternativo para cada foto (líneas 271-275). Aclarar que todas deben tenerlo; aunque la línea 50 pide describir cada foto, la condición de la línea 51 contradice ese requisito.
3. **Sugerencia — `docs/guia-del-panel.md:30-35`: falta el recorrido para editar una nota ya publicada y cambiar su portada.** En `apps/web/src/routes/admin/(session)/(panel)/(gated)/notas/+page.svelte:262` se abre la nota desde su título; el editor ofrece `Cambiar portada` cuando ya existe (`apps/web/src/lib/components/admin/post-editor/post-editor.svelte:641`). Añadir esos pasos y guardar los cambios.
4. **Sugerencia — `docs/guia-del-panel.md:50-52`: faltan pasos para reordenar o quitar fotos y retirar un álbum a borrador.** El editor usa el control de reordenamiento y ofrece `Quitar del álbum` (`apps/web/src/routes/admin/(session)/(panel)/(gated)/galeria/[id]/+page.svelte:526`, 575-582); los textos del control son `Mover antes` y `Mover después` (`packages/shared/src/ui-text/reorder.ts:2-5`). La transición `Retirar de publicación` también está disponible para el álbum publicado (`packages/server/src/modules/albums/service.ts:259`). Explicar los controles y la restricción de conservar una foto en un álbum publicado.

## Avance
- [x] Instrucciones, encargo, rama, worktree y HEAD verificados.
- [x] Diff y log revisados: archivos dentro del alcance del implementer y su checkpoint.
- [x] Guía contrastada con textos, controles, permisos y límites del código; revisadas visualmente las ocho capturas. Corresponden a sus secciones y no muestran datos personales visibles.
- [x] Verificación del encargo ejecutada; sin builds ni E2E según despacho.

## Archivos pendientes (sin commit)
- `specs/004-frontend-mvp/checkpoints/T36-review.md`: informe de revisión.

## Pruebas
- `node scripts/frontend/check-guide.mjs`: correcto, 11 secciones y 8 imágenes.
- `pnpm exec prettier --check docs/guia-del-panel.md`: correcto.
- Sin ejecución interactiva del panel; hallazgos contrastados mediante lectura de código.

## Bloqueo
Ninguno. Concord informó coincidencias de directorio con otras tareas, sin coincidencia del archivo reclamado.

## Siguiente acción
El coordinador verifica los hallazgos y devuelve los bloqueantes al implementer.
