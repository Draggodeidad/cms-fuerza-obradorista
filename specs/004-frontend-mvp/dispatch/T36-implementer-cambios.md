# Encargo T36 — cambios de la revisión

- Feature: 004-frontend-mvp · ID: T36 · Rol: implementer
- Rama: `feat/004-t36-admin-guide`
- HEAD esperado: `2bbef79`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T36`
- Encargo principal: `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T36-implementer.md` (sigue vigente: alcance, tono y reglas)
- Revisión: `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/checkpoints/T36-review.md`
- Coordinador: terminal `t6g`

**Ritmo de cuota:** sin E2E ni builds; salidas filtradas; sin avisos intermedios.

Hallazgos verificados por el coordinador en el código. Corrige los cuatro en `docs/guia-del-panel.md`:

1. **Verificación en dos pasos (l. 21-22):** tras escanear el código QR o copiar la clave, hay que tocar **Continuar** para llegar al campo del código (`enrollment.svelte`, paso 2 → 3). Añádelo como paso propio.
2. **Álbumes (l. 51):** para publicar, el álbum necesita al menos una foto y **todas** sus fotos con texto alternativo (`albums/service.ts`, validación de `publish`). Corrige la frase.
3. **Notas:** añade cómo editar una nota ya existente o publicada (se abre desde su título en **Notas**) y cambiar la portada (**Cambiar portada**), y que hay que guardar para que el cambio se vea en el sitio. Comprueba en el código si una nota publicada se actualiza al guardar o requiere otra acción, y descríbelo tal cual.
4. **Álbumes:** añade cómo reordenar fotos (**Mover antes** / **Mover después**, `ui-text/reorder.ts`), quitar una foto (**Quitar del álbum**) y retirar un álbum publicado (**Retirar de publicación**), con la restricción de que un álbum publicado debe conservar al menos una foto (compruébala en el servicio). Revisa que la l. 53 (**Archivar** «para retirar del sitio») siga siendo correcta junto a **Retirar de publicación**.

Usa solo textos que existan en `ui-text` o en el componente. `node scripts/frontend/check-guide.mjs && pnpm exec prettier --check docs/guia-del-panel.md`. Añade al checkpoint, commit acotado sin `Co-authored-by`, árbol limpio y `hc send t6g "T36 implementer hecho: specs/004-frontend-mvp/checkpoints/T36.md"`.
