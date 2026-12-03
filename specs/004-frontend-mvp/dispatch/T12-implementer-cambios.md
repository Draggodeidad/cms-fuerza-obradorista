# Encargo T12 — implementer (cambios)

- Feature: 004-frontend-mvp
- ID: T12 (Editor de contenido Tiptap) — camino crítico
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Rama: `feat/004-t12-editor`
- HEAD de partida: `3102d74`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T12`
- Revisión: `specs/004-frontend-mvp/checkpoints/T12-review.md` (sin seguimiento; no la incluyas en commits, ni `evidence/T12/review/`)
- Alcance: el mismo de `dispatch/T12-implementer.md`.
- Coordinador: terminal `t6g`

## Cambios pedidos (verificados por el coordinador)

1. **Fachada de embed con contraste y acciones de T07.**
   - `.editor-content :global(.tiptap a)` (`editor.svelte:493`) gana a `embed.css:10`: el enlace queda guinda sobre `ink`, a 1.80:1.
   - Además, el enlace y el botón dicen los dos «Ver publicación original», aunque el botón carga la publicación.
   - Usa el mismo marcado que produce el renderizador compartido para `embed` (`packages/server/src/content/render.ts`, solo lectura) y la misma presentación que la lectura de T07 (`article-view.svelte`, reglas `.reading :global(.embed-facade …)`, que no puedes editar). Iguálala en `embed.css` con los mismos tokens y nombres de acción.
   - Que ninguna regla genérica del contenido alcance la fachada.
   - E2E con axe sobre el documento completo y sobre el diálogo «Insertar publicación» tras «Probar».
2. **Barra de escritorio.**
   - A 1280, la barra mide más que el editor (1266 px frente a 1046 px): «Insertar publicación», deshacer y rehacer quedan fuera de vista, y los botones parecen texto suelto.
   - Agrupa (formato de texto · bloques · insertar · historial) con separadores.
   - Da a cada control aspecto de botón según `DESIGN.md` (`ui/button` variante fantasma o de contorno, o `ui/toggle` para las marcas).
   - Usa iconos de `@lucide/svelte` con nombre accesible y `title`, o etiquetas cortas.
   - Todo debe caber o envolver visiblemente en escritorio; el desplazamiento horizontal queda solo para móvil.
   - Conserva `role="toolbar"`, las flechas y el tabulador único.
3. **Barra móvil sin hueco ni solapes.**
   - `.toolbar-slot` reserva 44 px aunque la barra esté fija abajo, lo que deja una franja vacía sobre el editor.
   - La barra fija tapa contenido, y en el catálogo compite con la acción fija inferior.
   - La reserva solo existe cuando la barra está en el flujo.
   - Cuando está fija, el contenido final del editor gana `padding-bottom` para poder desplazarlo por encima de la barra.
   - Comprueba abrir y cerrar el teclado (`visualViewport`), el desplazamiento y el foco.
4. **Etiqueta visible del campo.** Renderiza `label` como `<label>` o encabezado visible asociado (`aria-labelledby`), conserva `aria-describedby` y usa un borde en reposo con el contraste de los campos de `DESIGN.md`. Captura del estado vacío sin foco.
5. **Estado activo de las marcas.** `primary-soft` sobre `surface` da ~1.2:1. Añade una señal que no sea solo color de fondo (borde o subrayado con contraste ≥ 3:1, WCAG 1.4.11), además de `aria-pressed`.
6. **Sugerencias aceptadas:**
   - **Imagen repetida:** documenta en la cabecera que `imageNodeId` apunta a la primera aparición del `mediaId`, y que las siguientes llevan un sufijo (`-2`, `-3`). Los requisitos de T14 llevan a la primera. Vitest del caso.
   - **Errores de carga de imagen:** el 404 se queda en caché; los demás errores no. Ofrece «Reintentar» en el nodo.
   - **Demo de `/dev/ui`:** monta el editor desde el inicio con alto reservado, en vez de montarlo al entrar en el ancla. Si eso rompe la prueba de arrastre de T13, la causa es el salto de alto: resuélvela con la reserva, no ocultando el editor.

## Pruebas
- `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && node scripts/frontend/bundle-budget.mjs && FO_TASK=T12 pnpm --filter @fo/web test:e2e t12- t04- t13- --workers=2 && scripts/frontend/screenshots.sh T12 && scripts/frontend/screenshots.sh T12 --check`
- `FO_TASK=T12 pnpm --filter @fo/web test:e2e --workers=4` (suite completa, una vez al final) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Mira las capturas a 375 y 1280: barra, fachada, vacío sin foco, móvil con teclado.

## Reglas
- Commits acotados por bloque (Conventional Commits en español), sin push y sin `Co-authored-by`. Checkpoint: añade, no reescribas; actualiza `## Skills`. Árbol limpio salvo `T12-review.md` y `evidence/T12/review/`.
- Todo localizador E2E acotado a `#t12` o al diálogo/listbox abierto, sin `.first()`.
- No pares entre cambios; «bloqueado» solo si necesitas un archivo fuera de alcance, red o un permiso.
- Al terminar o bloquearte: `hc send t6g "T12 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T12.md"`.
