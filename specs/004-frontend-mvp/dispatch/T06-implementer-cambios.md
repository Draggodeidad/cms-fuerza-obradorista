# Encargo T06 — implementer (cambios)

- Feature: 004-frontend-mvp
- ID: T06 (Shell público, SEO, 404 y error)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Rama: `feat/004-t06-public-shell`
- HEAD de partida: `f86b535`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T06`
- Revisión: `specs/004-frontend-mvp/checkpoints/T06-review.md` (sin seguimiento; no la incluyas en commits)
- Alcance: el mismo de `dispatch/T06-implementer.md` (incluida la ampliación a `scripts/frontend/bundle-budget.mjs`, que no hace falta volver a tocar).
- Coordinador: terminal `t6g`

## Cambios pedidos (verificados por el coordinador con las capturas)

1. **Menú móvil** (`header.svelte`).
   - Sustituye el `<details>` por la API nativa de popover: el botón «Menú» con `popovertarget` y el panel con `popover`. Es HTML y CSS, sin JS, así que se mantienen los 0 KB.
   - El navegador ya cierra con `Escape` y al pulsar fuera, y devuelve el foco al disparador. Compruébalo en E2E con JS desactivado: Enter abre, Escape cierra y el foco vuelve.
   - Presentación de hoja según `DESIGN.md`: panel desde arriba o desde el lado, con fondo, borde o sombra del sistema que lo separe de la página, y fondo atenuado con `::backdrop`.
   - Transición `sheet` de 280 ms con `@starting-style` y `transition-behavior: allow-discrete`. Con `prefers-reduced-motion`, solo *fade* de 0–120 ms.
   - Icono lucide en el disparador (menú y cerrar), con nombre accesible y `aria-expanded` si el navegador no lo expone solo. Objetivos ≥ 44 px.
   - Si el navegador no soporta `popover`, el panel queda visible en línea: anótalo como degradación aceptada.
2. **Tarjetas sin imagen** (`card-news.svelte`, `card-album.svelte`). Reserva el bloque 16:9 también sin portada (superficie `surface-muted` con la marca o un icono discreto) para que los títulos de una fila queden alineados. Cambia la prueba «tarjetas reservan imagen» para que cubra una rejilla mixta (la posición vertical del título es igual con y sin imagen).
3. **Pie** (`footer.svelte`).
   - Redes en una fila o rejilla adaptable: icono de la plataforma más el nombre de la plataforma (no la etiqueta de la semilla), con nombre accesible completo y objetivos ≥ 44 px. Si no hay icono lucide para una plataforma, usa solo el nombre.
   - Contacto (correo, teléfono, ciudad) y aviso de privacidad en grupos separados con su encabezado.
   - A 1280, columnas equilibradas sin el hueco central. A 375, el pie no debe dominar la página.
4. **404 y error** (`+error.svelte`). Altura adaptable al marco (no `min-h-screen` sumado a cabecera y pie) y un icono lucide en lugar del «!». Mantén el centrado en el 404 mínimo sin base de datos y en el 5xx.

## Pruebas
- `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && node --test scripts/dev-headers.test.mjs && FO_TASK=T06 pnpm --filter @fo/web test:e2e t06- t03- && node scripts/frontend/bundle-budget.mjs && scripts/frontend/screenshots.sh T06 && scripts/frontend/screenshots.sh T06 --check`
- `FO_TASK=T06 pnpm --filter @fo/web test:e2e --workers=4` (suite completa, una vez al final) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Añade capturas del menú abierto a 375 y mira todas a 375 y 1280.

## Reglas
- Commits acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Checkpoint: añade, no reescribas; actualiza `## Skills`. Árbol limpio salvo `T06-review.md` (no es tuyo).
- No pares entre cambios; «bloqueado» solo si necesitas un archivo fuera de alcance, red o un permiso.
- Al terminar o bloquearte: `hc send t6g "T06 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T06.md"`.
