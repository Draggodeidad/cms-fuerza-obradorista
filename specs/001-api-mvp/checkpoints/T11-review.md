# T11 — Checkpoint de reviewer (re-revisión)

- Fecha: 2026-11-28 12:21 CST (America/Mexico_City)
- Feature: 001-api-mvp
- Tarea: T11
- Rol: reviewer
- Estado: hecho
- Rama: `feat/001-t11-posts-state`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T11`
- Commit base: `6597e3bc391012496e1a1b69f73dc13ce4373fac`
- Último commit: `6afd6715265f05f7015bd80a6885b6bf057ff92b`
- Terminal Herdr: `t3j` · Sesión Codex: `01a22360-7319-76b1-b198-8d97283ea3e8`
- Concord: `codex:cf476200` · tarea `001-api-mvp-T11-review-r2`

## Avance

- [x] Leídos encargo, AGENTS.md, SDD, referencia reviewer, local-dates, constitución, workflow e índice ADR.
- [x] Worktree y rama correctos; árbol inicialmente limpio. Concord registrado; solapamientos solo de directorio con otras tareas, sin archivo común.
- [x] Leídos checkpoint y encargo del implementer y revisión r1. Historial con identidad del usuario; diff dentro del alcance.
- [x] Revisar H1, slug 200, contratos, tarjeta T11, CA-13, plan y ADR aplicables (0003, 0014, 0016, 0018, 0019, 0023, 0024, 0025, 0028).
- [x] Ejecutar instalación congelada y todos los comandos exigidos, verdes.
- [x] Sonda D1 independiente verde: HTML directo/anidado y slug de 200; colisiones hasta sufijo -11.
- [x] Veredicto aprobado; informe preparado para el coordinador t1y.
- [x] HEAD intacto y árbol con solo este checkpoint; sin cambios de código, commits, push, subagentes ni servidores dev.

## Archivos pendientes (sin commit)

- `specs/001-api-mvp/checkpoints/T11-review.md`: único archivo editable; revisión terminada, sin commit conforme al encargo.

## Pruebas

| Comando | Resultado | Hora |
|---------|-----------|------|
| `pwd && git rev-parse --abbrev-ref HEAD && git status --short` | Worktree/rama correctos; limpio | 12:17 CST |
| `git log --format=fuller 6597e3b..HEAD` y estadísticas de ambos diffs | Cinco commits con autor/committer Draggodeidad; siete archivos autorizados | 12:17 CST |
| `pnpm install --frozen-lockfile` | Verde; sin modificaciones de manifiestos/lockfile | 12:18 CST |
| `pnpm --filter @fo/server test -- posts` | Verde: 43 pruebas / 2 archivos, incluidas T10 y regresiones H1/slug | 12:18 CST |
| `pnpm --filter @fo/server test` | Verde: 120 pruebas / 9 archivos | 12:19 CST |
| `pnpm lint && pnpm typecheck` | Verde: ESLint, arquitectura, formato y tipos; Svelte sin errores ni avisos | 12:19 CST |
| `git diff --exit-code 6597e3b..HEAD -- packages/server/test/posts` y `git diff --check 6597e3b..HEAD` | T10 intacta; diff limpio | 12:19 CST |
| Sonda por stdin con `pnpm exec node --import tsx`, rutas/servicios reales, D1/R2 de Miniflare y las tres migraciones reales | Verde: 400 con alt vacío; corregir medios; publicar 200; alt actualizado y escapado en respuesta, GET admin, `getPostBySlug` y fila D1, incluidas imágenes anidadas y repetidas | 12:21 CST |
| Misma sonda D1: slugs | POST/PATCH explícito 201 → 400 `VALIDATION_ERROR`; slug explícito de 200 publicado y leído por `getPostBySlug`; tres títulos largos con once colisiones cada uno, sufijos -2…-11, todos ≤ 200 y sin guion final | 12:21 CST |
| `git status --short && git rev-parse HEAD` | Solo este checkpoint sin commit; HEAD sigue 6afd6715265f05f7015bd80a6885b6bf057ff92b | 12:21 CST |

La sonda usa un router Hono con actor editor inyectado; verifica contratos y persistencia, mientras las suites oficiales verifican la autenticación real y los permisos. El primer intento del harness mezcló Hono CommonJS y ESM, provocando el manejador de errores predeterminado (500 en lugar del 400 esperado). Se corrigió solo el comando por stdin para usar Hono ESM, igual que las rutas; la ejecución final pasó con código 0. No fue un fallo del producto ni se editaron archivos de código. Cada instancia Miniflare se cerró con `mf.dispose()`.

## Evidencia de revisión

| Punto | Resultado |
|-------|-----------|
| H1 de r1 | Resuelto: `service.ts:298` renderiza con el mapa ya validado; `service.ts:321` incluye `contentHtml` junto con estado/fechas en `repository.transition`. `repository.ts:144` guarda con un único UPDATE condicionado por ID, estado y updatedAt. El HTML administrativo y público coincide con los alt corregidos de imágenes directas y anidadas. |
| Slug 200 | `schemas/posts.ts:38` aplica max(200) a POST y PATCH. `service.ts:139` recorta la base y `service.ts:142` reserva el sufijo y elimina guiones finales. Docs de creación/generación (`docs/api/posts.md:79`, `:90`) dicen 200; PATCH reutiliza las reglas de creación. Lectura pública en límite comprobada. |
| Regresiones | Suite posts: 43 verdes (17 de T10 y 26 de T11). `test/posts/**` sin diferencias respecto a la base. Servidor completo: 120 verdes. La prueba ampliada comprueba respuesta, GET admin y lector público tras corregir medios. |
| Permisos y validación | Cuatro transiciones E+ y DELETE admin con `requireRole`; params/query/body aplicables pasan por Zod. Matriz oficial por endpoint: anónimo, editor, admin y admin sin 2FA, incluido PATCH publishedAt. |
| CA-13 | Transiciones válidas e inválidas, requisitos con lista estable, primera fecha y conservación/corrección, concurrencia, auditoría y borrado con cascade cubiertos y verdes. La corrección de H1 conserva la condición de concurrencia existente. |
| Capas y tipos | Routes → service → repository → db; sin importación de repositories ajenos; medios por servicio autorizado, auditoría esperada en la misma petición; sin any nuevo. Arquitectura, TypeScript estricto y formato verdes. |
| Alcance e historial | Diff general de siete archivos autorizados; re-revisión a089031..HEAD de cinco archivos autorizados. Cinco commits Conventional Commits en español, autor/committer Draggodeidad <antonioimanol7@gmail.com>, sin Co-authored-by; no se identificaron secretos en el diff ni mensajes. |

## Hallazgos

Sin hallazgos nuevos. H1 bloqueante de r1 resuelto y verificado; límite de slug 200 verificado.

## Veredicto

**aprobado**. Re-revisión acotada de `a089031..6afd671` (40403c5, 995151f, 6afd671), con comprobación general del alcance e historial `6597e3b..HEAD`. Los comandos exigidos y la sonda D1 independiente están verdes.

## Bloqueo

ninguno

## Siguiente acción

Coordinador t1y: leer este checkpoint, verificar los commits `40403c5`, `995151f` y `6afd671`, e integrar T11 en serie conforme a `docs/sdd-workflow.md` §7; ejecutar la validación integrada antes de marcar la tarea hecha.
