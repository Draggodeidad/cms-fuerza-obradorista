# T23 — Checkpoint de reviewer

- Fecha: 2026-12-03 17:54 CST (America/Mexico_City)
- Feature: 004-frontend-mvp
- Tarea: T23
- Rol: reviewer
- Estado: en-curso
- Rama: `feat/004-t23-album-editor`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T23`
- Commit base: `6976ea9`
- Último commit: `ae38694`
- Terminal coordinador: `t6g` · Sesión: `codex:832971de`

## Avance
- [x] Encargo, rol, rama y worktree verificados.
- [ ] Revisar contrato, diseño y pruebas.

## Archivos pendientes (sin commit)
- `specs/004-frontend-mvp/checkpoints/T23-review.md`

## Pruebas
Pendientes.

## Bloqueo
Ninguno.

## Siguiente acción
Leer documentos y revisar el diff.

## Avance de revisión
- Historial y diff: alcance del implementer respetado; HEAD coincide con el encargo.
- `pnpm --filter @fo/web test`: aprobado, 27 archivos y 75 pruebas.
- `scripts/frontend/check-tokens.sh`: aprobado.
- Playwright T23 en curso; revisión de contrato y capturas en curso.

## Resultado — 2026-12-03 17:55 CST (America/Mexico_City)
- Estado: hecho. Veredicto: **cambios**.
- Puerto 5223: cerrado después de Playwright. No se modificó código ni se hizo commit.

### Hallazgos bloqueantes

1. **Identificador de solicitud perdido en conflicto** — `apps/web/src/routes/admin/(session)/(panel)/(gated)/galeria/[id]/+page.svelte:170` y `:616`. Deducido del código: provocar `EDIT_CONFLICT` en un PATCH o una operación de foto con cabecera `x-request-id`; `apply` construye el mensaje, pero `load(false)` borra `error` y el diálogo no recibe `message`, así que el identificador no aparece. Guardar el mensaje y su identificador en estado propio del conflicto y pasarlo al diálogo. Además, asociar el identificador a la respuesta correspondiente, no a la variable global compartida entre peticiones concurrentes (`:38`).
2. **Recarga de alt fuera de la cola puede restaurar datos obsoletos** — `+page.svelte:576`, `:116` y `:127`. Deducido del código: editar alt e iniciar una operación de foto mientras su GET de recarga está pendiente; si el GET toma la versión anterior y llega después de la respuesta de la operación, `accept` sustituye el álbum reciente por la versión vieja. Se ocultan cambios confirmados y se usa un `updatedAt` obsoleto; el orden siguiente puede omitir fotos. Serializar la recarga con las operaciones o descartar respuestas obsoletas, y probar el orden inverso de respuestas.
3. **Evidencia móvil incompleta y estado de reordenación no demostrado** — `apps/web/e2e/shots/t23.shots.ts:166` y `:171`. Reproducido al inspeccionar las capturas entregadas: en `fotos-375`, `subiendo-375`, `error-foto-375`, `requisitos-375` y `ultima-375` la barra fija queda estampada sobre los controles en mitad de la captura de página completa; no se ven completos. La captura `reordenando` se toma tras pulsar el botón y no demuestra el arrastre ni el estado de reordenación. Capturar vistas legibles por regiones o estados del viewport y generar una captura durante el arrastre o guardado, en ambos tamaños.

### Componentes compartidos y límites
- El arrastre táctil no quedó verificado: la prueba móvil está omitida. No se atribuye un defecto al componente compartido sin reproducirlo.
- Revisión de las capturas de ambos tamaños mediante hojas de contacto; los estados existentes se inspeccionaron, pero la obstrucción descrita impide comprobar todos los controles en esas imágenes.
- No se midió interactividad bajo carga real con 24+ fotos; la prueba automatizada verifica que el orden incluya 24 IDs, no la latencia.
- La ruta de error inicial sin álbum (`+page.svelte:369`) no muestra icono; revisar como parte de los estados de error exigidos por el encargo.

## Pruebas
| Comando | Resultado |
|---------|-----------|
| `pnpm --filter @fo/web test` | 27 archivos, 75 pruebas aprobadas. |
| `scripts/frontend/check-tokens.sh` | Aprobado. |
| `FO_TASK=T23 pnpm --filter @fo/web test:e2e t23- --workers=2` | 29 aprobadas, 1 omitida (arrastre móvil); incluye axe. |

## Skills
⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md)

| Skill | Procedimiento | Resultado |
|-------|---------------|-----------|
| Taste Skill | Bordes, sistema, teclado, texto, móvil y revisión visual de evidencia | Revisadas capturas; obstrucción documentada arriba. No se verificó todo el teclado manualmente. |
| Impeccable | context, craft-floor, audit, critique A/B y `detect --json` | Detector sin resultados. Auditoría parcial: accesibilidad 3/4 (axe pasa; táctil omitido), rendimiento 2/4 (24 IDs sin medición de latencia), tema 4/4 (tokens), responsive 2/4 (evidencia obstruida), integridad 2/4 (carrera y request-id). La crítica visual queda limitada por las capturas. |
| Emil Kowalski | `review-animations` y `STANDARDS.md`; lectura del arrastre compartido | `prefers-reduced-motion` contemplado; arrastre táctil no verificado. La curva de salida prescrita por DESIGN prevalece sobre la recomendación de la skill. |

- Corregido: nada; revisión de solo lectura.
- Descartado: cambiar identidad visual o animación, por prioridad de DESIGN.md.
- Propuestas a DESIGN.md / AGENTS.md: ninguna.
- Questions skipped: encargo no interactivo.

## Bloqueo
Ninguno para entregar la revisión.

## Siguiente acción
El coordinador verifica los hallazgos y devuelve T23 al implementer para corregir los bloqueantes.
