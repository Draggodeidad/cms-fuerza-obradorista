# T10 — Checkpoint de reviewer

- Fecha: 2026-11-28 11:43 CST (America/Mexico_City)
- Feature: 001-api-mvp
- Tarea: T10
- Rol: reviewer
- Estado: hecho
- Rama: `feat/001-t10-posts`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T10`
- Commit base: `7d4604bda9fe00a17197b582ffd539b5c1b4ddf6`
- Último commit: `9ef735ddefbf51a948852438ae177222dc79ede1`
- Terminal Herdr: `t2v` · Sesión Codex: `01a2233d-a6bd-70b1-a0e4-cdbb3b0c5309`
- Concord: `codex:f7107fd6` · tarea `001-T10-review`

## Avance
- [x] Encargos reviewer/implementer, AGENTS.md, referencia reviewer, constitución y workflow leídos; rama y worktree verificados.
- [x] Spec, plan, tarjeta T10, checkpoint implementer, contratos de contenido/API y ADR aplicables revisados.
- [x] Concord registrado; solapamientos solo de directorio con T00/T07/T09, sin archivo compartido.
- [x] Estado inicial limpio; diff y commits limitados al alcance. `app.ts` intacto.
- [x] Ambos commits tienen autor y committer Draggodeidad <antonioimanol7@gmail.com>, Conventional Commits en español y ninguna coautoría.
- [x] Revisión de CA-12, permisos por endpoint, capas, validación, slugs/redirecciones, concurrencia, contenido, DTOs y auditoría terminada.
- [x] Todos los comandos del encargo verdes.
- [x] Veredicto escrito; único cambio de revisión: este checkpoint. Sin código editado, commits, push ni servidores dev.

## Archivos pendientes (sin commit)
- `specs/001-api-mvp/checkpoints/T10-review.md`: este checkpoint, único archivo autorizado.

## Pruebas
| Comando | Resultado | Hora |
|---------|-----------|------|
| `pwd; git rev-parse --abbrev-ref HEAD; git status --short` | Rama/worktree correctos, estado inicial limpio | 11:39 CST |
| `pnpm install --frozen-lockfile` | Verde; lockfile sin cambios | 11:40 CST |
| `pnpm --filter @fo/server test -- posts` | Verde: 17 pruebas / 1 archivo | 11:40 CST |
| `pnpm --filter @fo/server test` | Verde: 94 pruebas / 8 archivos | 11:41 CST |
| `pnpm lint && pnpm typecheck` | Verde: ESLint, arquitectura, formato y todos los paquetes; Svelte 0 errores/avisos | 11:41 CST |
| `git diff --check 7d4604b..HEAD` | Verde | 11:40 CST |
| `pnpm --filter @fo/server exec tsx -e '<comprobación de slug de longitud máxima>'` | Entrada title de 300 aceptada; base de 300; sufijo genera 302; updatePostSchema rechaza ese slug | 11:42 CST |

## Evidencia de revisión
| Punto | Resultado |
|-------|-----------|
| Rutas y roles | Exactamente GET/PATCH categorías y GET/POST/GET detalle/PATCH notas. Categorías GET E+, PATCH A; notas E+. Sin DELETE ni transiciones. La matriz de `test/posts/posts.test.ts:75` recorre las seis rutas con anónimo/editor/admin y admin sin 2FA. |
| Validación y listado | Esquemas Zod estrictos en params/query/body aplicables; `pageSize` usa el esquema común hasta 50. Prueba con filtros q/status/category combinados, total y páginas vacías. El HTML del cliente, incluido `content_html`, queda rechazado por objeto estricto. |
| Slugs | `slugify`, base alternativa `nota`, sufijos y reintento ante UNIQUE de post.slug; prueba con tres creaciones simultáneas. Duplicados explícitos devuelven SLUG_TAKEN. Consulta tanto slugs activos como históricos; ver H1 para longitud máxima. |
| Redirecciones | Cambio de publicada inserta slug anterior y actualiza en un batch D1; ambos usan el mismo token. Pruebas de redirección y escritor perdedor sin redirección extra. Un slug histórico, incluso de la misma nota, queda reservado y se rechaza con SLUG_TAKEN; reenviar el slug actual no crea redirección ni se rechaza por duplicado propio. Estos últimos dos casos se comprobaron por lectura de service.ts:207 y repository.ts:70/108, sin prueba HTTP adicional. |
| Concurrencia | Posts y categorías comparan `updatedAt` en el WHERE del UPDATE; no dependen solo de la lectura previa. Token ausente/viejo → EDIT_CONFLICT. Token siguiente avanza al menos 1 ms; prueba de dos escritores y reloj fijo para posts. |
| Contenido y medios | Esquema T03, serialización compacta, `renderContent` y `getMediaByIds`; portada e imágenes faltantes → VALIDATION_ERROR con IDs. Pruebas de creación y edición, HTML escapado y retirada de portada. |
| DTOs | Detalle con cover/category/author. Lectura autorizada de user solo id/email/name/role; autor nulo y ausencia de campos privados comprobados. |
| Auditoría | Servicios esperan `record` en la misma petición para create/update post y update category. Todos pasan userId/userEmail del actor; pruebas de acciones exitosas y ausencia de update por edición rechazada. |
| Capas, alcance y docs | routes → service → repository → db; medios/auditoría se usan por servicio, sin repositorios ajenos. Sin any introducido, secretos identificados ni cambios fuera del alcance. Las seis rutas están documentadas con rol, entrada, ejemplo y errores. |

## Hallazgos

- **H1 · menor — `packages/server/src/modules/posts/service.ts:139`:** el sufijo puede producir un slug que incumple el máximo de 300 del propio contrato (`packages/shared/src/schemas/posts.ts:26`). Reproducción: crear dos borradores con el mismo título de 300 letras `a`, sin slug explícito; el segundo recibe 302 caracteres (`a` × 300 + `-2`). Si el formulario reenvía ese slug al editar, recibe 400 VALIDATION_ERROR. Corrección sugerida: reservar espacio para el sufijo y recortar la base antes de comprobar cada candidato; añadir cobertura del límite. Verificación realizada sin editar archivos: `createPostSchema.safeParse({title: "a".repeat(300)})` acepta, la fórmula de `availableSlug` produce 302 y `updatePostSchema.safeParse({slug: "a".repeat(300) + "-2"})` rechaza. No se ejecutó esta reproducción adicional por HTTP; se verificaron el algoritmo y los esquemas instalados.

No se confirmaron hallazgos bloqueantes.

## Veredicto
**aprobado**, con H1 menor para seguimiento. CA-12 y matriz de permisos verificadas; comandos requeridos en verde. H1 afecta el caso límite de títulos repetidos de longitud máxima y no bloquea los criterios de integración de §7 del workflow.

## Bloqueo
ninguno

## Siguiente acción
Coordinador t1y: verificar H1 y decidir su seguimiento; integrar los commits `bbe8962911a9339f25eccf5e68de9e31a26da2cb` y `9ef735ddefbf51a948852438ae177222dc79ede1` conforme a `docs/sdd-workflow.md` §7, conservando este checkpoint de revisión. Después ejecutar validación integrada y habilitar T11.
