# Skills de diseño del frontend

- Actualizado: 2026-11-30 00:08 CST (America/Mexico_City)
- Obligatorias en toda tarea de UI por `apps/web/AGENTS.md` §5. **`DESIGN.md` y `AGENTS.md` ganan siempre.**
- Las rutas son de la máquina del usuario (fuera del repo): valen para el coordinador y para cualquier worktree.

## Rutas

| Skill | Nombre | `SKILL.md` (Codex, canónica) | Claude Code | Versión |
|-------|--------|------------------------------|-------------|---------|
| Taste Skill | `design-taste-frontend` | `/home/dragodeidad/.agents/skills/design-taste-frontend/SKILL.md` | `/home/dragodeidad/.claude/skills/design-taste-frontend` (enlace al anterior) | tasteskill 2.5.1 |
| Emil Kowalski | `emil-design-eng` | `/home/dragodeidad/.agents/skills/emil-design-eng/SKILL.md` | `/home/dragodeidad/.claude/skills/emil-design-eng` (enlace) | — |
| Emil Kowalski (revisión) | `review-animations` | `/home/dragodeidad/.agents/skills/review-animations/SKILL.md` y su `STANDARDS.md` | `/home/dragodeidad/.claude/skills/review-animations` (enlace) | — |
| Impeccable | `impeccable` | `/home/dragodeidad/.agents/skills/impeccable/SKILL.md` | `/home/dragodeidad/.claude/skills/impeccable/SKILL.md` (copia propia para Claude; difiere en rutas de arranque) | 4.9.1, motor 0.1.24 |

Complementarias de Emil (léelas solo si la tarea lo pide): `/home/dragodeidad/.agents/skills/{animate,gestures,mobile-native,choreograph,break-ui}/SKILL.md`.
`ask-sonner` es de React: aquí se usa `svelte-sonner`, no aplica.

## ¿Codex las carga en los worktrees?

**Sí, comprobado el 2026-11-29 23:55 CST** con `codex debug prompt-input` (codex-cli 0.169.0) dentro de
`fuerza-obradorista.worktrees/001-T23`: el catálogo que ve el modelo incluye `design-taste-frontend`,
`emil-design-eng`, `impeccable` y `review-animations`, con su archivo en `r0/…` (`~/.agents/skills`).
El catálogo solo trae nombre y descripción, así que **cada encargo ordena leer los `SKILL.md` por ruta
absoluta antes de escribir código**. `apps/web/AGENTS.md` tampoco se carga solo (el cwd del worker es la
raíz del worktree): el encargo también ordena leerlo.

Repetir la comprobación: `cd <worktree> && codex debug prompt-input hola | grep -o 'impeccable/SKILL.md' | head -1`.

## Taste Skill (`design-taste-frontend`)

**Qué cubre:** jerarquía, alineación, ritmo, copy, consistencia del sistema, teclado, rendimiento y un
«gate» automático para sitios de empresa estáticos.

**Cómo se usa aquí.** Está pensada para crear una identidad nueva; aquí la identidad ya existe. Aplica
**criterios**, no su generador.

| Sí se aplica | No se aplica (contradice `DESIGN.md` o el proyecto) |
|---|---|
| §5 Checklist: *Equal edges*, *One system*, *Keyboard and head*, *Copy and links*, *Fast*, *820/768/390/320*, *Your eyes* | §4 «The run»: `gate.mjs --start`, `deal.mjs`, `start.mjs`, `moments.mjs`, paletas y tipografías repartidas, kit en `public/assets` |
| §6 Never (sin fundidos al hacer scroll, sin parallax, sin logos inventados, sin datos inventados) | «Un momento» por página, entrada animada del hero, efectos, shaders y escenas |
| `references/layout-v4.md` (bordes y ritmo), `system.md` (formularios, teclado, head), `motion.md`, `perf.md`, `icons.md`, `copy-tells.md` | Regla 3 «una sección por pantalla», regla 5 (zoom y elevación en hover), regla 6 (fotos de stock), regla 1 (sin pies de foto: aquí los pies son contenido) |
| Para el panel, solo lo que no sea de «landing»: un sistema, bordes iguales, copy, teclado, objetivos de 44px | Reglas de landing en el panel (hero, cierre, metas `page-type`) |

- **No** crear `.taste-skill/` ni correr el gate: en Claude Code su hook `Stop` bloquearía la sesión.
- Opcional y de solo lectura: `node …/scripts/copy-lint.mjs` (sesgo al inglés; sus avisos son sugerencias).
- Configuración inicial: ninguna.

## Impeccable (`impeccable`)

**Qué cubre:** auditoría técnica, crítica de UX con heurísticas, pulido y un detector de antipatrones.
Ejecutable: `/home/dragodeidad/.agents/skills/impeccable/scripts/impeccable` (binario ya descargado; probado).

| Procedimiento | Cuándo | Cómo |
|---|---|---|
| Contexto | al empezar | `<exe> context --target <ruta del archivo>` (lee `PRODUCT.md` y `DESIGN.md`) |
| Piso de calidad | antes de editar UI | leer `reference/craft-floor.md`; panel → `reference/mode-operate.md`; notas y privacidad → `reference/mode-read.md`; landing → `reference/mode-persuade.md` |
| **Auditoría** (`audit`) | autorrevisión y review | `reference/audit.md`: 5 dimensiones 0–4 (accesibilidad, rendimiento, tema, responsive e integridad de la implementación) |
| **Crítica** (`critique`) | autorrevisión y review | `reference/critique.md`: A (diseño, Nielsen, carga cognitiva) y B (detector y navegador) |
| Detector | con cada crítica | `<exe> detect --json <archivos .svelte o URL local>` |
| Pulido, textos y bordes | opcional | `reference/{polish,clarify,harden,adapt}.md` |

Reglas en este repo:

- **Configuración inicial:** `impeccable context` responde `NO_PRODUCT_MD` y exige `PRODUCT.md` (comprobado). Lo crea **T02** en la raíz, con `<!-- impeccable:product-schema 1 -->` y la plantilla de `reference/init.md`, a partir de `PROYECTO.md`, y remite a `DESIGN.md` para lo visual sin repetir valores. Las inferencias van marcadas como «según PROYECTO.md».
- `document`, `init`, `new-work`, `world`, `bolder`, `colorize`, `overdrive` y `live` **no se usan**: reescriben la identidad o `DESIGN.md`.
- **Sin subagentes** (`AGENTS.md` raíz): la crítica corre A y luego B en secuencia, con el banner `⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md)` y cierre `Questions skipped: encargo no interactivo`. El aislamiento lo da el reviewer, que es otro proceso.
- Los resultados van al checkpoint (`## Skills`). `.impeccable/` local se ignora en Git salvo lo que decida el coordinador.
- Sugerencias que se descartan por regla: modo oscuro (S-53), otra fuente, otro color, otro radio, más animación.

## Emil Kowalski (`emil-design-eng`, `review-animations`)

**Qué cubre:** cuándo animar, curvas y duraciones, origen, interrupción, gestos, presión de botones y reduced motion.
**Cuándo:** diálogos, hojas, arrastrar, toasts, visor, menús, transiciones de estado y estados de botón.

- Implementer: `emil-design-eng/SKILL.md` §The Animation Decision Framework, §Component Building Principles, §Gesture and Drag, §Accessibility y §Review Checklist. Arrastrar y visor: además `gestures/SKILL.md`.
- Reviewer: `review-animations/SKILL.md` + `STANDARDS.md` (tabla Antes/Después/Por qué).
- El texto «respond only with…» de la sección *Initial Response* no aplica: el encargo ya trae la tarea.
- **Duraciones, curvas y escalas salen de `DESIGN.md`** (`state-change` 120ms, `enter` 220ms, `exit` 150ms, `sheet` 280ms, escala 0.97/0.98). `exit` usa `ease-in` por `DESIGN.md`; Emil lo marcaría: se descarta y se anota como propuesta.
- Configuración inicial: ninguna.

## Registro obligatorio (checkpoint del worker)

```markdown
## Skills
| Skill | Procedimiento o comando | Resultado |
|-------|-------------------------|-----------|
| Taste Skill | §5 (Equal edges, One system, …) | … |
| Impeccable | craft-floor · audit (puntajes) · critique (DEGRADED) · detect | … |
| Emil Kowalski | Review Checklist / no aplica: <motivo> | … |

- Corregido: …
- Descartado (motivo): …
- Propuestas a DESIGN.md / AGENTS.md: …
```
