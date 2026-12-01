# T01 — Checkpoint de reviewer

- Fecha: 2026-11-30 11:55 CST (America/Mexico_City)
- Feature: 004-frontend-mvp · Tarea: T01 · Rol: reviewer · Estado: hecho
- Rama: `feat/004-t01-tokens`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T01`
- Commit base: `9236c9100738a78aa2024930c92113f4ddc81317`
- Último commit: `1d033acf99acf729488b3931cbf17e09733ff5f9`
- Terminal Herdr: desconocida · Sesión: `codex:f0c58667`

## Avance
- Diff, historial y alcance revisados; no hay `.dev.vars` ni `demo-accounts.json` en el diff. No se añadieron endpoints ni cambios de contrato de API en esta tarea; los módulos `ui-text` son esqueletos.
- Pruebas críticas revisadas: cinco pruebas con aserciones, sin skips. Alias y componentes inspeccionados. Puertos 5201 y 5401 libres.
- Los dos fallos del diálogo ya confirmados por el coordinador se omiten aquí, como pide el encargo.

## Archivos pendientes (sin commit)
- `specs/004-frontend-mvp/checkpoints/T01-review.md`: revisión terminada, sin commit.

## Pruebas
| Comando | Resultado | Hora |
|---------|-----------|------|
| `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm --filter @fo/web test && pnpm build && scripts/frontend/check-tokens.sh --self-test && pnpm audit --prod --audit-level high && scripts/sdd/check.sh` | Correcto; 5 pruebas web, 0 errores de svelte-check, sin vulnerabilidades conocidas. SvelteKit avisa que `config.alias` está obsoleto. | 2026-11-30 11:55 CST (America/Mexico_City) |
| `pnpm test` | No repetido: el encargo acepta el resultado verde registrado por el implementer. | 2026-11-30 11:55 CST (America/Mexico_City) |
| `pnpm --filter @fo/web exec node --input-type=module` con `cn` | Reproduce ambos hallazgos siguientes. | 2026-11-30 11:54 CST (America/Mexico_City) |

## Hallazgos
1. **Bloqueante — `apps/web/src/lib/utils.ts:1`, `apps/web/src/lib/components/ui/card/card-description.svelte:16`.** `cn` confunde las utilidades tipográficas propias con colores: `cn('text-muted text-body-sm')` devuelve solo `text-body-sm`; a la inversa `cn('text-body-sm','text-muted')` devuelve solo `text-muted`. Afecta también botones y numerosos componentes, que pierden color o tipografía del sistema. Reproducir con `pnpm --filter @fo/web exec node --input-type=module -e "import {cn} from 'cn'; console.log(cn('text-muted text-body-sm'))"`. Configurar el merge para reconocer por separado las utilidades de texto y los colores del tema, y probar ambas órdenes y variantes.
2. **Bloqueante — `apps/web/src/lib/components/ui/date-picker/date-picker.svelte:21`, `apps/web/src/lib/components/ui/popover/popover-content.svelte:27`.** `cn('w-sidebar','w-calendar-max')` conserva ambas clases; el CSS generado coloca `w-sidebar` después, por lo que prevalecen 248px en lugar de 340px. El calendario tiene siete celdas de 44px más relleno y desborda la superficie. Reproducir con ese `cn` y comprobar el orden de las reglas en el CSS del build. Configurar el merge para anchuras propias y dimensionar el popover para todo el calendario y sus rellenos, con límite adaptable al viewport.

## Skills
⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md). Questions skipped: encargo no interactivo.

| Skill | Procedimiento | Resultado |
|-------|---------------|-----------|
| Taste Skill | Pasada propia de sistema, copy, teclado y tamaños en código | Colisiones de clases y anchura del calendario documentadas; no hay pantallas para una inspección completa. |
| Impeccable | craft-floor, audit, critique A/B; `impeccable context` y `detect --json apps/web/src/lib/components/ui` | Detector `[]`; contexto informa `NO_PRODUCT_MD`, previsto para T02. Auditoría provisional: accesibilidad 2/4, rendimiento 3/4, tema 2/4, responsive 1/4, integridad 2/4; falta catálogo real y axe. Crítica: inconsistencias de color/tipografía y calendario; sin evaluación visual integral. |
| Emil Kowalski / review-animations | Pasada estática de duración, foco y reduced motion frente a DESIGN.md | No se comprobó interrupción ni gestos en navegador; salida ease-in se conserva por DESIGN.md. |

- Corregido: nada; reviewer sin edición de código.
- Descartado: cambios de gusto, modo oscuro y cambio de curva de salida, por DESIGN.md y S-53.
- Propuestas a DESIGN.md / AGENTS.md: ninguna.

## Veredicto
**cambios**.

## Bloqueo
Ninguno.

## Siguiente acción
El coordinador reproduce los hallazgos y solicita correcciones al implementer.
