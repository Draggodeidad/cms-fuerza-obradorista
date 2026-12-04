# T33 — Checkpoint de reviewer

- Fecha: 2026-12-04 13:16 CST (America/Mexico_City)
- Feature: 004-frontend-mvp · Tarea: T33 · Rol: reviewer · Estado: hecho
- Rama: `feat/004-t33-lightbox` · Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T33`
- Base: `b437f3d` · HEAD: `aff28b1` · Coordinador: `t6g` · Sesión Codex: desconocida
- Veredicto: **cambios**.

## Hallazgos

1. **Bloqueante — inspección incompleta de chunks sin mapa**. `scripts/frontend/bundle-budget.mjs:171`: el nombre `preload-helper` conserva una excepción incondicional; si ese chunk carece de mapa se acepta cualquier contenido, incluso código propio o dependencias prohibidas cuyos nombres no aparecen en imports estáticos. Es una excepción preexistente, pero contradice el contrato de esta revisión de aceptar sin mapa únicamente el runtime fijado y de fallar cerrado ante código propio no inspeccionable. **Deducido del flujo**, no se inyectó un chunk manipulado. Reproducción propuesta: construir un chunk de entrada llamado `preload-helper` con código adicional y sin mapa; el `catch` omite el análisis del cuerpo. Corrección: fijar también sus bytes si se autoriza expresamente, o inspeccionarlo/fallar cerrado; no eximirlo por nombre.
2. **Sugerencia — carrera pendiente de prueba específica**. `apps/web/src/hooks.client.ts:4` y `apps/web/src/routes/admin/+layout.ts:1`: `init` solo cubre la URL inicial; al navegar con CSR desde S-05 al panel queda el import de layout, mientras SvelteKit carga nodos en paralelo. El encargo previo identifica esa carrera para validaciones durante carga. No reproduje una violación en navegación desde S-05 y los 76 E2E pasaron; comprobar esa transición con un test de CSP y validación temprana antes de considerar cerrada la cobertura. Si se reproduce, asegurar `jitless` antes de evaluar o validar los nodos destinos.

## Revisión

- Expresión de ruta cubre `/admin` y `/dev/ui` y descendientes, no prefijos parciales. `rg` de Zod/Superforms apunta a panel, catálogo o módulos de servidor; CSP sin cambios. `media.ts` ya no reexporta `mediaUrl`; prueba importa de shared.
- 404, SEO, teclado, foco y movimiento reducido pasan E2E; implementación conserva precarga, diálogo modal, contador, pie/crédito condicionales y controles de una foto. Revisados los cambios de optimización: mantienen gestos y controles. No se probó el gesto físico en dispositivo ni la carrera de navegación descrita arriba.
- Capturas existentes de rejilla, visor, sin pie, una foto, vacío y 404 examinadas en 375 y 1280; la semilla muestra marcadores de foto. Sin desborde aparente. La prueba E2E comprueba desborde y axe; no se midieron independientemente todos los objetivos o estados de foco en capturas.
- Presupuesto aceptado: **61 436/61 440 B**, margen 4 B; cualquier cambio de dependencias, compilador o contenido común puede romperlo. No se trata como bloqueo por decisión del coordinador.
- Diff y commits examinados; archivos en alcance ampliado. No se modificó semilla ni se hizo commit. Puerto 5233 cerrado.

## Pruebas

| Comando | Resultado |
|---|---|
| `pnpm --filter @fo/web test` | 27 archivos, 75 pruebas aprobadas |
| `scripts/frontend/check-tokens.sh` | aprobado |
| `node scripts/frontend/bundle-budget.mjs` | aprobado; S-05 61 436 B |
| `FO_TASK=T33 pnpm --filter @fo/web test:e2e t33- t05- t03- --workers=2` | 76 aprobadas |
| Reexportar temporalmente `mediaUrl` y ejecutar presupuesto | falla con dependencias prohibidas y 89 154 B; archivo restaurado y comprobado con `cmp` |

## Skills

- Taste: jerarquía, bordes, teclado y rendimiento contrastados con capturas y diseño existente.
- Impeccable: `context` y `detect --json` (sin hallazgos automáticos); pasada de accesibilidad, responsive e integridad y crítica visual en un contexto. ⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md). Questions skipped: encargo no interactivo. No se asignan puntajes sin comprobación completa.
- Emil `review-animations`: gestos, cancelación y movimiento reducido revisados en código y E2E. | Antes | Después | Por qué |\n| — | — | Sin hallazgo de movimiento verificado. |
- No se corrigió código por rol reviewer; no se proponen cambios de identidad visual.

## Archivos pendientes (sin commit)
- `specs/004-frontend-mvp/checkpoints/T33-review.md`: informe de revisión.

## Bloqueo
Ninguno para entregar; el hallazgo bloqueante requiere decisión o corrección del coordinador.

## Siguiente acción
Coordinador: verificar la excepción `preload-helper` y decidir corrección; probar navegación CSR hacia panel con CSP.
