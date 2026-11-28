# T03 — Checkpoint de reviewer

- Fecha: 2026-11-28 10:40 CST (America/Mexico_City)
- Feature: 001-api-mvp
- Tarea: T03
- Rol: reviewer
- Estado: hecho
- Rama: `feat/001-t03-content`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T03`
- Commit base: `0cce45fd68c6ac958543f908fc8c173a56dba0e0`
- Último commit: `2a86529b036142611bdff690daef6285022b7664`
- Terminal Herdr: `t2f` · Sesión Codex: `01a22304-f123-7b40-9a92-c39ac15e9186`
- Concord: `codex:c8135948`, tarea `001-T03-review`; solapamientos de directorio revisados, archivos distintos.

## Avance
- [x] Encargo y rol leídos; constitución y workflow revisados; pwd y rama coinciden.
- [x] Estado inicial limpio; diff y commits limitados al alcance de T03 y su checkpoint; autor/committer del usuario, Conventional Commits, sin coautoría.
- [x] Revisar código y contrato contra CA-4, S-9, S-10 y ADR aplicables.
- [x] Ejecutar instalación congelada, pruebas exigidas y casos adversarios independientes.
- [x] Emitir veredicto `aprobado`; Concord cerrado (`complete`, versión 2); `hc send t1y` entregado (`started: true`, turno 6).

## Archivos pendientes (sin commit)
- `specs/001-api-mvp/checkpoints/T03-review.md`: único archivo editable; no se crearán commits.

## Pruebas
| Comando | Resultado | Hora |
|---------|-----------|------|
| `pwd`, `git rev-parse --abbrev-ref HEAD`, `git status --short`, `git log --format=fuller 0cce45f..HEAD`, `git diff --stat 0cce45f..HEAD` | Worktree/rama correctos, árbol inicial limpio, 3 commits y 8 archivos dentro del alcance | 10:38 CST |
| `pnpm install --frozen-lockfile` | Verde, lockfile sin cambios | 10:38 CST |
| `pnpm --filter @fo/shared test && pnpm --filter @fo/server test -- content` | Verde: 131 shared y 25 en Workers | 10:38 CST |
| `pnpm lint && pnpm typecheck` | Verde: arquitectura y formato; todos los paquetes; Svelte 0 errores y avisos | 10:38 CST |
| `pnpm --filter @fo/server exec tsx --input-type=module` con script por stdin, sin crear archivos | Verde: 77 comprobaciones adversarias independientes en Node; documento con 100 000 citas y documento UTF-8 de aproximadamente 4 MB rechazados sin desbordar pila (ambos <1 ms redondeado por la medición) | 10:39 CST |
| `git diff --check 0cce45f..HEAD` y revisión de imports/patrones prohibidos | Verde; sin `any`, DOM, `@tiptap/html`, imports a repositories ni server desde shared | 10:38 CST |
| `git status --short`, `git diff --exit-code`, `git rev-parse HEAD`, `scripts/sdd/check.sh` | Solo este checkpoint sin seguimiento; ningún cambio de código ni commit nuevo; HEAD sigue en `2a86529`; estructura SDD completa | 10:40 CST |

## Cobertura de revisión
- `packages/shared/src/content/schema.ts:13`: protocolos permitidos contrastados con 19 variantes inválidas independientes: mayúsculas mixtas, espacios, tabulador real y literal `\\t`, entidades numéricas y `&colon;`, `data:`, `vbscript:`, rutas relativas y protocolos ajenos. Las 3 familias permitidas aceptadas.
- `packages/shared/src/content/schema.ts:27`: objetos y atributos estrictos; nodos/marcas cerrados; niveles 2/3; estructura de listas/citas; rechazo de HTML como entrada y campos extra. La suite cubre toda la lista; los casos independientes repiten entradas hostiles en raíz, bloques y marcas.
- `packages/shared/src/content/schema.ts:143`: límites anteriores a la recursión, tamaño UTF-8, cantidad de nodos y ciclos comprobados en la suite; profundidad extrema de 100 000 citas y volumen de ~4 MB comprobados adicionalmente por stdin.
- `packages/shared/src/content/embeds.ts:14`: válida/inválida por cada una de las 5 plataformas, mensaje exacto, hosts suplantados (`youtube.com.evil.com`, `evil.com/youtube.com/...`, credenciales con `@`), enlaces cortos prohibidos, formatos Facebook S-10 y coherencia estricta de provider/id/url verificados.
- `packages/server/src/content/render.ts:17`: escape de texto y atributos (`<script>`, comillas simples/dobles, `&`), href y rel seguro; dimensiones positivas y alt/srcset 400w/1920w provenientes del resolver; caption escapado; medio ausente/ID distinto/dimensiones inválidas rechazan sin HTML parcial.
- `packages/server/src/content/render.ts:42`: fachada con enlace y botón de cada plataforma sin script/iframe; miniatura YouTube en `i.ytimg.com`; el ID se escapa y el esquema rechaza IDs fabricados con comillas/etiquetas.
- `packages/shared/src/content/schema.ts:201`: IDs anidados en listas y citas, duplicados eliminados y orden conservado; `JSON.stringify(doc)` incluye literalmente `"mediaId":"<id>"` (S-9).
- `docs/api/content.md`: contrato, límites, formato de nodos, firmas del módulo, resolver, errores y ejemplos JSON → HTML contrastados con código y pruebas. Conexión con medios/notas/ajustes descrita como integración posterior.
- Arquitectura y proceso: render escrito a mano; dependencias y mapa de medios por invocación; ninguna importación de repositories ajenos; los 8 archivos del diff pertenecen al alcance y checkpoint autorizado. Los 3 commits conservan autor y committer `Draggodeidad <antonioimanol7@gmail.com>`, mensajes Conventional Commits y ninguna coautoría. Sin secretos observados en diff, pruebas, checkpoint o mensajes de commits.

## Límites de la verificación
- T03 no crea endpoints; `requireRole` y la matriz sin sesión/editor/admin no aplican a este diff.
- La integración real con getMediaByIds, persistencia de content_json/HTML y publicación corresponde a tareas posteriores; se comprobó el contrato de T03 con resolvers de prueba, no esos flujos futuros.
- La suite de render se ejecutó en el pool Workers; las 77 comprobaciones adicionales se ejecutaron en Node. No se levantaron servidores dev.
- El runner Workers emite un aviso de deprecación del paquete del pool; las pruebas terminan con exit 0. No se modificaron dependencias ni configuración.

## Hallazgos
Sin hallazgos bloqueantes ni menores confirmados en el diff revisado.

## Veredicto
`aprobado`: CA-4 y los contratos T03/S-9/S-10 verificados para `0cce45f..2a86529`. Pruebas exigidas y comprobaciones adversarias en verde.

## Bloqueo
ninguno

## Siguiente acción
Coordinador: verificar esta revisión y las pruebas; integrar T03 conforme al flujo SDD. El aviso `hc send t1y "T03 reviewer aprobado: specs/001-api-mvp/checkpoints/T03-review.md"` ya fue entregado.
