# T30 — Checkpoint de reviewer

- Fecha: 2026-12-04 12:34 CST (America/Mexico_City)
- Feature: 004-frontend-mvp
- Tarea: T30
- Rol: reviewer
- Estado: en-curso
- Rama: `feat/004-t30-public-posts`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T30`
- Commit base: `b437f3d`
- HEAD: `3002e3b`
- Coordinador: `t6g` · Sesión: `codex:ada4df88`

## Avance
- [x] Encargo, rol, rama y worktree verificados.
- [ ] Revisión de contrato, diseño y pruebas.

## Pruebas
Pendientes.

## Bloqueo
Ninguno.

## Siguiente acción
Leer documentos y revisar el diff.

## Progreso parcial
- Diff y alcance inspeccionados; HEAD coincide. `check-tokens.sh` pasó; Vitest: 27 archivos, 75 pruebas aprobadas. Bundle en curso.
- ⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md).
- Bundle: aprobado, `/notas` 0 bytes gzip. HTTP reproducido en servidor: `pagina=01`, página repetida, categoría repetida/inexistente y página 999 → 404; vacíos simulados general y de categoría existente → 200. La simulación no prueba una base realmente vacía.
- Inspección del código: `error(404)` no se captura como Zod; otros errores se propagan. JSON-LD usa serializador que escapa caracteres peligrosos.
- `scripts/frontend/screenshots.sh T30 --check`: correcto; se inspeccionaron los diez archivos en montaje, con imágenes de marcador de la semilla. HTTP adicional: página 0, negativa, decimal y categoría mal formada → 404; página 1 → 200.
- Hallazgo de diseño detectado: filtros `rounded-full` contravienen Shapes de DESIGN.md. Suite E2E en curso; T03-session registra fallo pendiente de diagnóstico.
- Medición Chromium propia a 375 y 1280: ancho del documento igual al viewport; chips 72–125 × 44 px y enlace de paginación 86 × 44 px. Foco definido por regla global `:focus-visible`. Falta terminar E2E.

## Hallazgos

**Veredicto: cambios.**

1. **Bloqueante — `apps/web/src/routes/(public)/notas/+page.svelte:24` y `:35`:** los enlaces de filtro usan `rounded-full`, aunque `DESIGN.md:336` reserva ese radio a badges de estado y avatares. Reproducido en las capturas y el navegador en ambos anchos: los controles aparecen como píldoras. Sustituir por el radio de control público previsto en el sistema (`rounded-md`), conservando el área táctil y el estado activo.
2. **Sugerencia — `apps/web/e2e/t30-posts.e2e.ts:4` y `:35`:** la prueba denominada «paginación conservan la categoría» no navega una segunda página filtrada, y faltan en la batería automatizada los casos `pagina=01` y `categoria` repetida. Los dos últimos se reprodujeron manualmente con 404; la preservación del filtro se deduce del componente compartido, no se reprodujo con una categoría que tenga más de 12 notas. Añadir cobertura que ejercite estos casos sin modificar la semilla permanente.

### Fuera de T30
- Suite compartida: `apps/web/e2e/t03-session.e2e.ts:15` falló en escritorio esperando «Verificación lista.» durante 25 s en `/dev/ui#t03`; la variante móvil pasó. No se atribuye al diff T30 ni se diagnosticó la causa.

## Skills
⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md).

| Skill | Procedimiento | Resultado |
|---|---|---|
| Taste Skill | Bordes, sistema, teclado, head, copy, rendimiento y revisión de capturas | Jerarquía editorial clara; radio de chips incumple DESIGN.md, hallazgo arriba. |
| Impeccable | context, craft-floor, audit y critique A/B secuenciales, detect | Accesibilidad 3/4; rendimiento 4/4; tema 3/4; responsive 3/4; integridad 3/4. `detect --json`: `[]`. Navegación y vacíos claros, fallo de radio señalado; sin desborde medido. |
| Emil | No aplica | Enlaces nativos; no se agregó movimiento. |

- Corregido: nada, revisión de solo lectura del código.
- Descartado: animaciones, otras fuentes y paletas; contradicen DESIGN.md y alcance.
- Propuestas a DESIGN.md / AGENTS.md: ninguna.
- Questions skipped: encargo no interactivo.

## Cierre — 2026-12-04 12:38 CST (America/Mexico_City)
- Estado: hecho. Rama y HEAD verificados; diff y log dentro del alcance. Inventario antiguo niega listado de categorías, pero S-31 aprobado y servicio vigente prevalecen.
- `pnpm --filter @fo/web test`: 27 archivos, 75 pruebas aprobadas. `scripts/frontend/check-tokens.sh` y `scripts/frontend/screenshots.sh T30 --check`: aprobados. `node scripts/frontend/bundle-budget.mjs`: aprobado; `/notas` 0 bytes gzip.
- `FO_TASK=T30 pnpm --filter @fo/web test:e2e t30- t06- t03- --workers=2`: 45 pasaron, 1 falló en T03 compartida; todas las T30, incluyendo axe en ambos perfiles, pasaron.
- HTTP con curl: página inválida, cero, negativa, decimal, cero inicial, repetida y fuera de rango y categoría mal formada, inexistente y repetida → 404; página 1 y vacíos simulados en DEV → 200. No se alteró la semilla; vacío real sin simulación no se verificó.
- Canonical, prev/next y metadatos revisados en código y pruebas; serialización JSON-LD escapa caracteres peligrosos. Error no Zod se propaga por lectura del código, sin inyección de fallo. Capturas existentes completas revisadas; 375 y 1280 sin desborde, objetivos medidos ≥ 44 px, foco global definido.
- Puertos 5230 y 5430 cerrados. Sin commits ni push.
- Archivo pendiente sin commit: `specs/004-frontend-mvp/checkpoints/T30-review.md`.
- Bloqueo: ninguno. Siguiente acción: coordinador verifica el hallazgo y solicita corrección al implementer.
