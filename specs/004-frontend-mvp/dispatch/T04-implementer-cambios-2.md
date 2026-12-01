# Encargo T04 — implementer (cambios 2)

- Feature: 004-frontend-mvp
- ID: T04
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `cffe32e372c3fed67c6a3ce663e2c85a294590d8`
- Rama: `feat/004-t04-dev-ui`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T04`
- Alcance: el de `dispatch/T04-implementer-cambios.md`, **más** `apps/web/src/lib/components/ui/{alert,button,breadcrumb,toggle,toggle-group,checkbox,radio-group,sheet}/**` (T01 ya está hecha y ninguna tarea activa los toca). No toques `T04-review.md`.
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T04.md`
- Coordinador: terminal `t6g`

Partes de `2b42f31`. Lo entregado está bien; corrige solo esto (revisión + coordinador) y no te detengas ni avises hasta terminarlo:

## En `ui/**` (arregla el componente, no el ejemplo; quita los parches del catálogo)
1. **`alert`:** icono a la izquierda y título/descripción a su derecha (columna `auto 1fr` cuando hay icono, sin hueco cuando no). Variantes `info`, `success`, `warning` y `error` con los tokens `*-soft`/texto de `DESIGN.md` (conserva `default` y `destructive`), icono propio de cada una en el catálogo.
2. **`button`:** todos los tamaños ≥ 44×44 de área accionable (`min-w-touch-target`; los de icono no se encogen).
3. **`breadcrumb`:** enlaces con objetivo ≥ 44px de alto.
4. **`toggle`/`toggle-group`:** estado presionado visible sin depender solo del color de fondo tenue (borde y contraste ≥ 3:1) y borde en reposo en grupo.
5. **`checkbox`/`radio-group`:** solo lectura no puede parecer error (hoy el borde sale guinda) y no cambia de valor al accionarlo.
6. **`sheet`:** relleno lateral igual en encabezado, cuerpo y pie; acciones en el mismo orden que el diálogo (principal arriba en móvil).
Agrega estos casos a las pruebas de estados existentes si aplica.

## En el catálogo y `admin/base`
7. **Select:** ligado a su valor; elegir «Comunicados» se ve en el disparador (prueba con ratón y teclado).
8. **Fecha:** `ui/date-picker` en todos sus estados (no `input type="date"`, que sale en inglés). Si el componente no admite error o deshabilitado, anótalo en el checkpoint como hueco de `date-picker`.
9. **Checkbox, switch:** control y etiqueta en la misma línea, la etiqueta también acciona (área ≥ 44px). **Radio:** grupo con al menos dos opciones y leyenda.
10. **Tabla:** encabezado «Estado»; en móvil, lista de tarjetas (título, estado, fecha y acciones) en vez de tabla con desplazamiento (`DESIGN.md`, Tabla de datos). El componente definitivo es de T08: aquí basta el ejemplo.
11. **`page-header`:** nivel de encabezado configurable (por defecto `h1`), también en `empty-state` si lleva título; pruebas de título, descripción y acciones.
12. **`loading-skeleton`:** los nombres accesibles del catálogo en español (no `list`, `table`, `form`).
13. **Objetivos:** la prueba mide en 375 también dentro de cada superficie abierta (diálogo, alerta, hoja, menú, select, popover, calendario), y un `::after` solo cuenta si está posicionado y amplía el área de verdad (compruébalo con `elementFromPoint` en el borde).
14. **Capturas (S-50):** quita la opción `quality` de `captureShot` (siempre 70). Parte `catalogo` en capturas por sección (tokens, tipografía, botones, campos, controles, estados) que quepan en 300 KB; borra las que ya no se declaren. Espera a que termine la animación de entrada.

Descartado por el coordinador: texto nativo de `type=file` (lo pone el navegador según su idioma; las pantallas usan el cargador de T10) y la prueba aislada de `csr` (la cubre T03 con `/dev/ui#t03`).

**E2E:** usa el filtro con guion, `test:e2e t04-`: `t04` a secas coincide también con la ruta del worktree y corre todo.

Verificación: `pnpm --filter @fo/web check && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && pnpm --filter @fo/web test:e2e t04- && scripts/frontend/screenshots.sh T04 && scripts/frontend/screenshots.sh T04 --check && pnpm build && FO_TASK=T04 pnpm --filter @fo/web test:e2e t04- --project=preview && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`. **Mira cada captura.** `## Skills` al día (pasada de Emil sobre lo tocado en `ui/**`). Commits por bloque, checkpoint con cabecera al día, árbol limpio salvo `T04-review.md`, y aviso al final: `hc send t6g "T04 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T04.md"`.
