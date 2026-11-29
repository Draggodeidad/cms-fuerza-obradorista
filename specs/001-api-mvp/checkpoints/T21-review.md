# T21 — Checkpoint de reviewer

- Fecha: 2026-11-28 23:34 CST (America/Mexico_City)
- Feature: 001-api-mvp
- Tarea: T21
- Rol: reviewer
- Estado: hecho
- Rama: `feat/001-t21-rerender`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T21`
- Commit base: `1071609`
- Último commit: `d7f553917fb88534e57ee077b7d048296cf616ec`
- Terminal Herdr: `t4p`; coordinador `t1y` · Sesión Codex: `01a225c7-d5c4-75c3-bb18-39a132a152dc` · Concord: `codex:b865610c`

## Avance
- [x] Leídos encargo, AGENTS, skills SDD/local-dates/caveman-review, referencia reviewer, constitución, workflow, documentos de tarea y ADR aplicables.
- [x] Worktree y rama verificados; árbol inicial limpio; Concord registrado sin solapamientos.
- [x] Revisados diff, historial, alcance, arquitectura, contratos, concurrencia, auditoría y documentación contra T21, CA-20 y S-14.
- [x] Instalación congelada y todas las pruebas exigidas verdes.
- [x] Contraprueba H1 temporal con fallo esperado y restauración exacta.
- [x] Validación global completa verde; veredicto aprobado, sin hallazgos.

## Archivos pendientes (sin commit)
- Solo `specs/001-api-mvp/checkpoints/T21-review.md`, nuevo. El cambio temporal de audit-atomic/posts.test.ts se restauró byte por byte en finally y se verificó con git diff. Ningún commit del reviewer.

## Pruebas
| Comando | Resultado | Hora |
|---------|-----------|------|
| `pwd; git rev-parse --abbrev-ref HEAD; git status --short` | Ruta/rama correctas; árbol inicial limpio | 23:30 CST |
| `pnpm install --frozen-lockfile` | Verde; sin cambios del lockfile | 23:30 CST |
| `pnpm --filter @fo/server test -- rerender` | Verde: 3 archivos, 30 pruebas | 23:30 CST |
| `pnpm --filter @fo/server test -- media` | Verde: 3 archivos, 61 pruebas | 23:30 CST |
| `pnpm --filter @fo/shared test` | Verde: 3 archivos, 134 pruebas | 23:30 CST |
| Contraprueba H1: describe.skip temporal en audit-atomic/posts.test.ts + `pnpm --filter @fo/server test -- hardening` | Exit 1 esperado: falta registro rollback en inventario (L266/L318); 529 pasan, 1 falla; restaurado | 23:31 CST |
| `git diff --exit-code -- packages/server/test/audit-atomic/posts.test.ts` | Verde: restauración verificada | 23:31 CST |
| `pnpm --filter @fo/server test -- hardening` | Verde tras restaurar: 4 archivos, 530 pruebas | 23:32 CST |
| `pnpm lint && pnpm typecheck && pnpm test && pnpm build` | Verde completo, exit 0: arquitectura/formato/TS; svelte-check 0 errores/avisos; shared 134 + db 56 + server 1172 = 1362 pruebas; build Cloudflare | 23:33 CST |
| `scripts/sdd/check.sh; git diff --check 1071609..HEAD; git diff --check; git status --short` | Verde; solo este checkpoint pendiente | 23:33 CST |

## Registro de avances
- 2026-11-28 23:30 CST (America/Mexico_City): checkpoint inicial; worktree/rama y Concord correctos. Instalación frozen verde. Diff de 27 archivos dentro del alcance y dos commits con identidad del usuario. Re-render 30, media 61 y shared 134 verdes.
- 2026-11-28 23:31 CST (America/Mexico_City): contraprueba temporal H1 falla por registro rollback ausente, sin error de sintaxis; archivo restaurado exactamente. Revisión estática/documental sin hallazgos. Iniciados hardening y gates globales.
- 2026-11-28 23:32 CST (America/Mexico_City): hardening 530, lint y typecheck verdes; resto de suite/build en curso. Checkpoint actualizado tras cada grupo de pruebas.
- 2026-11-28 23:34 CST (America/Mexico_City): suite global 1362 pruebas y build verdes; revisión completa sin hallazgos. Único cambio permanente: este checkpoint.

## Evidencia de revisión
- Alcance: los 27 archivos de `1071609..d7f5539` pertenecen a la tarjeta y al checkpoint del implementer. No hay cambios en render, public-*, app.ts, dependencias, esquema ni configuración. Los dos commits conservan autor y committer `Draggodeidad <antonioimanol7@gmail.com>`, Conventional Commits en español, sin Co-authored-by.
- `media/repository.ts:120`: instr busca el parámetro completo `"mediaId":"<id>"` con comilla de cierre, de modo que un sufijo no coincide. No usa LIKE ni SQL crudo interpolado: comillas, `%` y `_` son datos y no alteran la consulta. Solo notas publicadas y about/privacy del singleton; una fila por documento y orden por tipo/ID. El contrato depende de JSON.stringify compacto (ADR-0022).
- `media/service.ts:130`: el alt se compara con la lectura usada en el CAS interno de T20d. Una pérdida de versión no audita ni consulta usos. El aviso se calcula tras el batch exitoso y siempre existe; crédito/alt idéntico/no usos devuelven []. El PATCH no escribe HTML.
- `posts/service.ts:422`, `posts/repository.ts:149`: Zod estricto 1–50 UUID v7 únicos, query vacía; ruta literal previa a parámetros y requireRole(editor). Reusa prepareContent → servicio de medios → render existente. Solo escribe HTML/actor/versión monótona con ID+versión+publicada. Un batch por nota, auditoría condicional y metadata correcta. Cero filas relee, omite ausente/no publicada o reintenta una vez; segunda pérdida aún publicada devuelve 409 sin evento del perdedor. Se preserva el orden de cada array y JSON/slug/publishedAt/estado/resto de campos.
- `settings/service.ts:179`: cuerpo/query vacíos estrictos, requireRole(admin), normalización del seed {}, validación de ambos JSON, medios por servicio y render común. Ambos HTML/actor/versión en un batch CAS; evento update site_settings con entityId "1" y content_rerendered. 404 sin singleton y 409 sin evento al perder el CAS; respuesta SiteSettingsDetail.
- Permisos: inventario de rutas y matriz con cuerpos vacíos y válidos. Posts 401/200/200; settings 401/403/200; ambos 403 sin 2FA de admin. AppType infiere cuerpos y respuestas y el PATCH de media con staleContent.
- CA-19: pruebas HTTP de ambos endpoints instalan trigger de aborto, exigen 500 INTERNAL_ERROR y comparan snapshot de posts/redirects/settings/media/audit igual; no queda evento. Ambos servicios entran en el inventario obligatorio de rollback. Las carreras se fuerzan con mutaciones D1 reales entre lectura y batch; verifican evento ganador y ausencia del perdedor.
- H1 T20f: contraprueba permanente cubre skip/only/todo/skipIf/runIf propios y ancestros anidados, bucles y hermano activo. Contraprueba temporal exigida confirmó fallo del inventario al omitir la suite real de posts; restauración exacta comprobada con git diff.
- EDIT_CONFLICT coincide literalmente con el encargo. Los tests HTTP de nota abierta antes de re-render (PATCH) y ajustes (PUT) exigen 409 y ese mensaje; no crean eventos extra.
- Documentación de los cinco archivos coherente con el código: aviso informativo, skipped, permisos, CAS, imágenes faltantes, atomicidad por nota y persistencia del HTML. Las lecturas públicas antes/después se comprueban sin nuevas llamadas al render.
- Constitución: lint valida capas y repositorios cruzados; typecheck estricto incluye tests; no se añade any ni se observaron secretos en el diff. Sin commits, push, subagentes, servidores dev ni despliegues durante esta revisión.

## Límites de verificación
Las pruebas ejecutan D1/R2 local en Miniflare. No se valida despliegue remoto ni UI, que están fuera de T21. El inventario H1 es un lexer conservador; las pruebas D1 ejecutadas aportan la evidencia de rollback real.

## Hallazgos
Sin hallazgos bloqueantes, menores ni notas accionables confirmadas. H1 heredado de T20f cerrado con contraprueba permanente y reproducción temporal negativa.

## Veredicto
**aprobado**. T21 satisface CA-20 y S-14, los requisitos de auditoría CA-19 en los endpoints nuevos y el cierre de H1. Todas las pruebas exigidas y gates globales verdes.

## Bloqueo
ninguno

## Siguiente acción
Coordinador t1y: verificar este checkpoint y el diff `1071609..d7f5539`; continuar integración y PR por el flujo SDD. No quedan correcciones requeridas del reviewer.
