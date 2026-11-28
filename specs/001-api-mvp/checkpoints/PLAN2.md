# PLAN2 — Checkpoint de planner

- Fecha: 2026-11-28 17:52 CST (America/Mexico_City)
- Feature: 001-api-mvp
- Tarea: PLAN2
- Rol: planner
- Estado: hecho
- Rama: `feat/001-seguimiento`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista`
- Commit base: `bf71d41`
- Último commit: `2b8b123957129ae2d8ea4ed99cf68fbca2f9d95e` (sin commits propios)
- Terminal Herdr: desconocida · Coordinador: `t1y` · Sesión Codex: `01a22489-72ab-7913-8cdd-ac13dd612d09`

## Avance

- [x] Leídos AGENTS, encargo, skills sdd/local-dates, referencia planner, constitución, flujo SDD, índice ADR y plan previo.
- [x] Verificados cwd/rama; Concord `001-api-mvp-PLAN2` registrado, sin solapamientos.
- [x] Inspeccionados CA-19…CA-22, MEMORY, ADR-0018/0022/0024/0031, PROYECTO y servicios/repositorios mutadores. Inventario de 23 llamadas a record (sin contar su definición), más helper audit de álbumes.
- [x] Batch condicional y resolución pnpm comprobados en copias externas.
- [x] Seguimiento completo agregado: T20/T21/T23/T24, decisiones, archivos, pruebas CA-19…CA-22 y desglose ≤1 día con tandas de máximo tres implementers.
- [x] Revisión final: prefijo del plan intacto, inventario contrastado con las 23 llamadas, git diff --check verde, rama/cwd correctos. Entrega preparada para t1y.

## Unidad completada: diseño T20/T21

- Agregada primera parte del seguimiento: inventario completo (23 llamadas + ocho usos del helper de álbumes), API de builders de auditoría, guardas CAS, multisentencia, riesgos Better Auth/R2 y re-render con contratos/permisos.
- Spike adicional json_each verde; reordenación en una sentencia conserva el evento global. T23/T24 y desglose completos; revisión final terminada.

## Archivos pendientes (sin commit)

- `specs/001-api-mvp/plan.md`: seguimiento completo agregado; contenido previo intacto (569 líneas nuevas).
- `specs/001-api-mvp/checkpoints/PLAN2.md`: final, estado hecho. Sin commits autorizados en este encargo.
- Preexistente ajeno: `docs/frontend/` sin seguimiento. No se toca ni se elimina.

## Pruebas
| Comando | Resultado | Hora |
|---------|-----------|------|
| Spike externo final de D1 | 9/9 verdes, incluido reorder json_each con un evento | 17:49 CST |
| `git diff --check` y comparación byte/prefijo contra HEAD | Verde; plan previo intacto, sección nueva única, CA/IDs presentes | 2026-11-28 17:51 CST (America/Mexico_City) |
| Copia externa `/tmp/fo-plan2-pnpm`: lockfile-only offline + audit prod + why prod + frozen lockfile-only | Hook elimina arista prod, 0 vulnerabilidades; freeze verde | 17:46 CST |
| Spike externo `node …/vitest.mjs run --config /tmp/fo-plan2-d1/vitest.config.ts --root /tmp/fo-plan2-d1` | 7/7 verdes, rollback confirmado | 17:43 CST |
| `pwd`, `git rev-parse --abbrev-ref HEAD`, `git status --short` | Worktree/rama correctos; docs/frontend/ preexistente | 17:42 CST |

## Hallazgos

- Coordinador t1y confirmó: alineación documental antes de T20, sin bloqueo; conservar orden R2 actual y explicitar límite transaccional D1.
- Hook externo `.pnpmfile.cjs` readPackage, solo Better Auth 1.7.28: elimina peerDependencies.drizzle-kit y peerDependenciesMeta.drizzle-kit. Audit prod baja de 1 moderado a 0; `pnpm why --prod drizzle-kit` vacío; `install --lockfile-only --offline --ignore-scripts --frozen-lockfile` verde. No es una instalación completa ni sustituye la suite futura de T24.
- Registro de paquetes consultado sin instalar: Tailwind/@tailwindcss/vite 4.3.5; shadcn-svelte 1.8.2; bits-ui 2.22.0; Superforms 3.1.0; Formsnap 2.1.0. Peers incluyen Kit 3 / Svelte 5 / Vite 8 según corresponda.
- pnpm 11.4.0: override `better-auth@1.7.28>drizzle-kit: "-"` NO elimina el peer (lo vuelve `*`); audit prod conserva 1 moderado. Variante `:peer` rechazada con ERR_PNPM_INVALID_SELECTOR. No asumir docs de pnpm más reciente. Hook readPackage comprobado en copia externa con resultado limpio.
- Spike externo `/tmp/fo-plan2-d1`: D1 real de Miniflare mediante pool-workers 0.23.0, Vitest 4.1.12, Drizzle 0.45.4. 9/9 pruebas verdes (incluye builder Drizzle genérico sin FROM de entidad): changes() tras RETURNING, cero filas, DELETE, EXISTS previo, rollback por trigger, peligro de DML intermedio y carrera tipo último admin.
- Pendiente del coordinador: ADR-0024 / PROYECTO §7.4 aún contienen texto anterior a la decisión de MEMORY/spec. Confirmado por t1y que los alinea antes de implementar T20; sin pregunta pendiente.
- Borrado media hoy elimina R2 antes de D1. El plan explicita el límite D1/R2 y el comportamiento ante fallo posterior del batch.

## Bloqueo
ninguno. Coordinador t1y confirmó por hc que alinea ADR-0024 / PROYECTO §7.4 antes de T20 y acepta conservar R2-first con rollback limitado a D1.

## Siguiente acción
Coordinador: revisar `git diff -- specs/001-api-mvp/plan.md` y este checkpoint; alinear ADR-0024/PROYECTO §7.4 y actualizar tasks.md; despachar T20a/T24 según el desglose. Evidencia temporal disponible en `/tmp/fo-plan2-d1` y `/tmp/fo-plan2-pnpm`.
