# 001 — Checkpoint del coordinador

## Estado actual
- Actualizado: 2026-11-29 00:41 CST (America/Mexico_City)
- Fase: **seguimiento 2 completo · PR de `feat/001-seguimiento-2` a `main`**
- Rama de integración: `feat/001-seguimiento-2` · Commit base: `c6dd9f0` (`main`)
- Coordinador: terminal `t1y` · Concord: tarea `001-followup-T20-T21`
- Despachos abiertos: ninguno
- Codex: ventana reiniciada a las 22:42 CST
- Bloqueo: ninguno
- **Siguiente acción:** fusionar el PR #4, actualizar `main` y comprobar el CI de `main`

## Registro (más reciente arriba)

### 2026-11-29 00:41 CST (America/Mexico_City) — merge del PR #4 autorizado por el usuario
- Petición explícita: "fusiona el PR #4 y actualiza main". El CI del PR está en verde. Merge con merge commit y `main` local actualizado.

### 2026-11-28 23:39 CST (America/Mexico_City) — PR #4 abierto
- `feat/001-seguimiento-2` subida; PR #4 a `main` (https://github.com/Draggodeidad/cms-fuerza-obradorista/pull/4), con T20f, T21 y la conclusión de T23. CI: run `46229876195` → success.
- El merge queda pendiente de una petición explícita del usuario. La rama `feat/001-t23-frontend-spike` es solo local (no se sube sin pedirlo).

### 2026-11-28 23:35 CST (America/Mexico_City) — T21 integrada (`hecha`); seguimiento completo
- Revisión: `f001-t21-rev` → aprobado, sin hallazgos (`checkpoints/T21-review.md`). El coordinador verificó la consulta de `staleContentForMedia`: el valor va como parámetro y la búsqueda `"mediaId":"<uuid>"` incluye la comilla de cierre, así que no hay coincidencias por prefijo.
- Integración: cherry-pick → `f72a0f0` `76a05ed`, sin conflictos.
- Suite integrada en la raíz: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → exit 0; `scripts/sdd/check.sh` → OK (shared 134, db 56, server 1172).
- Evidencia: CA-20 y S-14 en `test/rerender/**` (30): `staleContent`, ambos endpoints, carreras, rollback por trigger y mensaje de `EDIT_CONFLICT`. La matriz de permisos y `AppType` están ampliadas, y H1 de T20f está cerrado.
- Limpieza: terminal `f001-t21-rev` cerrada; worktree `001-T21` retirado (rama conservada).
- Estado del seguimiento: T20 (T20a–T20f), T21, T23 (spike sin integrar) y T24 → `hecha`. No quedan tareas abiertas en el tablero de 001.

### 2026-11-28 23:29 CST (America/Mexico_City) — T21 entregada; revisión
- `f001-t21-impl` → hecho (`0d4726f`, `d7f5539`). El coordinador lo verificó: el diff se limita al alcance de la tarjeta, `media` no importa `posts` ni `settings`, y no hay `Co-authored-by`. Resultados: `rerender` 30, `media` 61, `hardening` 530 y shared 134; `lint` y `typecheck` en verde.
- Despacho: T21 reviewer → `f001-t21-rev` (`dispatch/T21-reviewer.md`).

### 2026-11-28 23:14 CST (America/Mexico_City) — despacho de T21
- Worktree `../fuerza-obradorista.worktrees/001-T21`, rama `feat/001-t21-rerender`, base `1071609` (verificado). Encargo `dispatch/T21-implementer.md`; terminal `f001-t21-impl`. Incluye H1 de la revisión de T20f.

### 2026-11-28 23:14 CST (America/Mexico_City) — T20f integrada (`hecha`); T20 cerrada; T21 `lista`
- Revisión: `f001-t20f-rev` → aprobado (informe en `checkpoints/T20f-review.md`). H1 menor, verificado por el coordinador: `rollbackCases` no mira los ancestros `describe.skip`. Se traslada a T21, que tiene el archivo en su alcance.
- Integración: cherry-pick → `0f26e9c` `69586a0` `6706db7`, sin conflictos.
- Suite integrada en la raíz: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → exit 0; `scripts/sdd/check.sh` → OK (shared 131, db 56, server 1122).
- Evidencia: CA-19 cerrado de forma transversal (inventario en `test/hardening/audit-coverage.test.ts`, auth/users con `record`, `docs/api/audit.md`). T20 → `hecha` (T20a–T20f).
- Limpieza: terminal `f001-t20f-rev` cerrada; worktree `001-T20f` retirado (rama conservada).

### 2026-11-28 23:10 CST (America/Mexico_City) — T23 cerrada (`hecha`, sin integrar)
- `f001-t23-impl` → hecho, éxito con reservas (`8297fcc`, `8f333c9`, `90068eb`). El coordinador verificó: diff limitado a `apps/web/**`, `pnpm-lock.yaml`, `pnpm-workspace.yaml` y su checkpoint. `pnpm --filter @fo/web test` 5/5 y `svelte-check` sin errores ni avisos, en el worktree.
- Sin revisor: es un spike que no se integra; la evidencia está en el checkpoint. La conclusión se copió a MEMORY.md y a ADR-0031 §Nota, como pide la tarjeta.
- No verificado: interacción en navegador (no hay navegador disponible para el worker).
- Limpieza: terminal `f001-t23-impl` cerrada; el worktree `001-T23` se conserva como referencia hasta el PR.

### 2026-11-28 23:07 CST (America/Mexico_City) — T20f entregada; revisión
- `f001-t20f-impl` → hecho (`8305afd`, `be9a2e8`, `7f4e08d`). El coordinador lo verificó: el diff se limita al alcance (sin `src/**`) y sin `Co-authored-by`. Resultados: `hardening` 511/511, `audit-atomic` 112/112, `lint` y `typecheck` en verde.
- Despacho: T20f reviewer → `f001-t20f-rev` (`dispatch/T20f-reviewer.md`), con pruebas negativas del inventario.

### 2026-11-28 22:58 CST (America/Mexico_City) — T23: bloqueo de Form resuelto por el coordinador
- Aviso de `f001-t23-impl`, verificado en `checkpoints/T23.md` (worktree): `shadcn-svelte@1.8.2 add form` → `Registry item 'form' does not exist … styles/nova`. La documentación vigente (`/docs/forms`) pide Field más envoltorios manuales de Formsnap. Button, Input y Checkbox se generaron bien.
- Decisión (dentro de CA-21 y de la regla del plan "alternativa compatible de la misma familia"): Field generado, más los envoltorios copiados de la documentación oficial, con su URL y fecha. Sin código propio que aparente el componente generado. No cambia la spec: la rama no se integra.
- Aviso aparte: `runed@0.35.1` (transitivo de bits-ui/svelte-toolbelt) declara el *peer* Kit `^2.21.0`. No se silencia: verificación en tiempo de ejecución y, como experimento separado, `overrides` a `runed@0.38.0`.

### 2026-11-28 22:54 CST (America/Mexico_City) — despacho de T20f y T23
- Worktrees creados desde `feat/001-seguimiento-2` @ `c748a4e` (verificado: rama y HEAD de cada uno):
  - T20f → `../fuerza-obradorista.worktrees/001-T20f`, `feat/001-t20f-audit-coverage`; encargo `dispatch/T20f-implementer.md`; terminal `f001-t20f-impl`.
  - T23 → `../fuerza-obradorista.worktrees/001-T23`, `feat/001-t23-frontend-spike`; encargo `dispatch/T23-implementer.md`; terminal `f001-t23-impl`. Rama aislada: **no se integra**.
- Alcances disjuntos (T20f: `packages/server/test/{hardening/audit-coverage,audit-atomic/{audit,posts}}.test.ts`, `docs/api/audit.md`; T23: `apps/web/**`, lockfile de su rama).

### 2026-11-28 22:53 CST (America/Mexico_City) — reanudación tras el reinicio de Codex; rama `feat/001-seguimiento-2`
- `/sdd-resume`: ningún worktree ni despacho abierto; `main` @ `c6dd9f0` (PR #3 fusionado, CI verde). Ventana de Codex reiniciada a las 22:42 CST.
- Rama nueva `feat/001-seguimiento-2` desde `main` @ `c6dd9f0` para T20f, T21 y T23 (autorización del usuario en MEMORY 2026-11-28: commits atómicos en rama nueva y PR al final).
- Plan de despacho: T20f (implementer) y T23 (spike, rama aislada) en paralelo; alcances disjuntos (T20f: `packages/server/test/**`, `docs/api/audit.md`; T23: `apps/web/**` y lockfile de su rama, nunca se integra). T21 al integrar T20f.

### 2026-11-28 18:32 CST (America/Mexico_City) — PR y merge autorizados por el usuario
- Petición explícita del usuario: "abre ya el PR con T20 y T24, después hazle merge a main y actualiza main". Se sube `feat/001-seguimiento`, se abre el PR a `main` con T20a–T20e y T24 y, con el CI en verde, se fusiona con merge commit.
- Queda fuera de este PR: T20f (`lista`), T21 (`pendiente`, depende de T20f) y T23 (`lista`).

### 2026-11-28 18:30 CST (America/Mexico_City) — pausa de despachos por cuota de Codex
- Lectura de cuota: **93 % usado**, ventana de 5 h hasta las 22:42 CST (`"rate_limits".primary` en `~/.codex/sessions`). Queda menos del ~15 %: no se abren implementers ni reviewers nuevos (§9, MEMORY 2026-11-26).
- Hecho en el seguimiento: T24 y T20a–T20e (CA-22 y CA-19 en los seis módulos de servicios). Suite integrada en verde: shared 131, db 56, server 1120. `pnpm audit --prod` → 0.
- Pendiente: T20f (`lista`; cierre transversal de CA-19 más H1 de T20a y H1 de T20b), T21 (depende de T20f) y T23 (`lista`, spike).
- Worktrees: ninguno activo; ramas de tarea conservadas. `docs/frontend/` (del usuario, sin seguimiento) no se toca.

### 2026-11-28 18:30 CST (America/Mexico_City) — T20d integrada (`hecha`)
- Revisión: `f001-t20d-rev` → aprobado (informe en `checkpoints/T20d-review.md`).
- Integración: cherry-pick → `90905d3` `1c4bd1f` `912dbe9` `7fa5c21`, sin conflictos.
- Suite integrada en la raíz: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → exit 0; `scripts/sdd/check.sh` → OK (packages/shared test: Tests 131 passed (131);packages/db test: Tests 56 passed (56);packages/server test: Tests 1120 passed (1120);).
- Evidencia: CA-19 (medios): `test/audit-atomic/media.test.ts` 17/17 (subida, PATCH con CAS interno y borrado concurrente, borrado con R2 primero). Revisión: H1 y H2 menores, confirmados y corregidos (`logEvent` en `http/logger.ts`, ADR-0027); re-revisión r1 aprobada (`checkpoints/T20d-review-r1.md`).
- Limpieza: terminal `f001-t20d-rev` cerrada; worktree `001-T20d` retirado (rama conservada).
- Desbloqueo: T20f → `lista`.

### 2026-11-28 18:26 CST (America/Mexico_City) — T20e integrada; cambios de T20d entregados; re-revisión
- T20e integrada (`39b6da8`, `f1f09db`): suite integrada en verde (server 1103).
- T20d cambios (`ad0f11b`, `5f0a542`), verificados por el coordinador. `logEvent(deps, event, fields)` en `http/logger.ts`, con campos explícitos y `requestId`; `Deps.requestId?` se rellena en `dependencies.ts`; `console.` ya solo aparece en `http/logger.ts`. Prueba nueva del borrado concurrente durante el PATCH.
- Despacho: re-revisión acotada → `f001-t20d-rev` (`dispatch/T20d-reviewer-r1.md`).

### 2026-11-28 18:25 CST (America/Mexico_City) — T20e integrada (`hecha`)
- Revisión: `f001-t20e-rev` → aprobado (informe en `checkpoints/T20e-review.md`).
- Integración: cherry-pick → `39b6da8` `f1f09db`, sin conflictos.
- Suite integrada en la raíz: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → exit 0; `scripts/sdd/check.sh` → OK (packages/shared test: Tests 131 passed (131);packages/db test: Tests 56 passed (56);packages/server test: Tests 1103 passed (1103);).
- Evidencia: CA-19 (redes y ajustes): `test/audit-atomic/social-settings.test.ts` 17/17; reorder con `UPDATE … FROM json_each(?)` (110 IDs, 2 parámetros). Revisión sin hallazgos.
- Limpieza: terminal `f001-t20e-rev` cerrada; worktree `001-T20e` retirado (rama conservada).

### 2026-11-28 18:21 CST (America/Mexico_City) — T20c integrada; T20d en `cambios`; T20e en revisión
- T20d, revisión (`checkpoints/T20d-review.md`, en el worktree): aprobado salvo dos hallazgos menores, ambos verificados por el coordinador.
  - H1: no hay prueba ni documentación del `PATCH` cuando el medio se borra tras `find` (409 frente a 404). Confirmado por lectura de `service.ts`.
  - H2: `console.error` en `media/service.ts` contradice ADR-0027 ("El logger … es el único que escribe en la consola"). Confirmado con `grep console. packages/server/src`: solo están `http/logger.ts` y ese.
  - Se piden los cambios en la misma rama (`dispatch/T20d-implementer-cambios.md`). Se amplía el alcance a `http/logger.ts`, un campo opcional `requestId` en `Deps` (`env.ts`) y `http/dependencies.ts`.
- T20e implementer en `hecho` (`1084610`, `cf5219e`), verificado: `audit-atomic/social-settings` 17/17, `social` 45/45 y `settings` 29/29. El reorder usa `UPDATE … FROM json_each(?)`; en la regresión, la lista vacía ya no se audita (decisión del plan).
- Despachos: T20e reviewer → `f001-t20e-rev`; T20d cambios → `f001-t20d-impl` (Codex nuevo, misma rama; el reviewer anterior ya está cerrado).

### 2026-11-28 18:20 CST (America/Mexico_City) — T20c integrada (`hecha`)
- Revisión: `f001-t20c-rev` → aprobado (informe en `checkpoints/T20c-review.md`).
- Integración: cherry-pick → `c966075` `0813b91` `8f14fad`, sin conflictos.
- Suite integrada en la raíz: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → exit 0; `scripts/sdd/check.sh` → OK (packages/shared test: Tests 131 passed (131);packages/db test: Tests 56 passed (56);packages/server test: Tests 1086 passed (1086);).
- Evidencia: CA-19 (álbumes): `test/audit-atomic/albums.test.ts` 38/38 (8 acciones, trigger por HTTP, carreras). Revisión sin hallazgos.
- Limpieza: terminal `f001-t20c-rev` cerrada; worktree `001-T20c` retirado (rama conservada).

### 2026-11-28 18:19 CST (America/Mexico_City) — T20b integrada (`hecha`)
- Revisión: `f001-t20b-rev` → aprobado (informe en `checkpoints/T20b-review.md`).
- Integración: cherry-pick → `22a2427` `c239011` `ff1baa4`, sin conflictos.
- Suite integrada en la raíz: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → exit 0; `scripts/sdd/check.sh` → OK (packages/shared test: Tests 131 passed (131);packages/db test: Tests 56 passed (56);packages/server test: Tests 1048 passed (1048);).
- Evidencia: CA-19 (notas/categorías): `test/audit-atomic/posts.test.ts` 32/32 (trigger por función vía HTTP, carreras reales, snapshot completo). H1 (menor: `$onUpdate` en el caso `state`) verificado en `packages/db/src/schema/posts.ts:63` y trasladado a T20f.
- Limpieza: terminal `f001-t20b-rev` cerrada; worktree `001-T20b` retirado (rama conservada).

### 2026-11-28 18:16 CST (America/Mexico_City) — T20c implementer hecho, verificado; despacho del reviewer
- `f001-t20c-impl` en `hecho`, commits `614aa7d`, `61e0455` y `9acee8a`, árbol limpio, dentro del alcance. El cambio en `test/albums/albums.test.ts` sigue al nuevo contrato de `mutatePhotos` (devuelve sentencias).
- Verificación del coordinador: sin `record`/`waitUntil` en `albums/*`; `audit-atomic/albums` 38/38 y `albums` 59/59.
- Despacho: T20c reviewer → `f001-t20c-rev`. Codex: 56 % usado (lectura anterior). T23 se pospone hasta cerrar T20/T21 o hasta el reinicio de las 22:42.

### 2026-11-28 18:14 CST (America/Mexico_City) — T20b implementer hecho, verificado; despacho del reviewer
- `f001-t20b-impl` en `hecho`, commits `ea88abe`, `cdb3a60` y `a5e35b1`, árbol limpio. Diff dentro del alcance; el único cambio en una regresión (`posts-state.test.ts`: `toBeNull` → `toEqual([])`) sigue al nuevo contrato del repositorio.
- Verificación del coordinador: no quedan `record` ni `waitUntil` en `posts/*`; `audit-atomic/posts` 32/32 y `posts` 75/75.
- Despacho: T20b reviewer → `f001-t20b-rev`.

### 2026-11-28 18:13 CST (America/Mexico_City) — despacho de T20e
- Worktree `001-T20e` desde `967dd27`, verificado. Alcance disjunto de T20b y T20c (`social`, `settings`). Encargo `dispatch/T20e-implementer.md` → `f001-t20e-impl`. Activos: 3 implementers (T20b, T20c, T20e) y 1 reviewer (T20d).

### 2026-11-28 18:13 CST (America/Mexico_City) — T20d implementer hecho, verificado; despacho del reviewer
- `f001-t20d-impl` en `hecho`, commits `654349e` y `23aa88e`, worktree limpio. Diff en `media/{service,repository}.ts`, `test/audit-atomic/media.test.ts`, `docs/api/media.md` y el checkpoint (no tocó `test/media/**`).
- Verificación del coordinador: diff de `service.ts` leído (batch en las tres funciones, compensación de R2 esperada, log de limpieza sin el error); `audit-atomic/media` 14/14 y `media` 53/53. Pregunta para el reviewer: un borrado entre `find` y el batch en `patchMedia` da 409, no 404.
- Despacho: T20d reviewer → `f001-t20d-rev`. Activos: 2 implementers (T20b, T20c) y 1 reviewer.

### 2026-11-28 18:07 CST (America/Mexico_City) — despacho de T20b, T20c y T20d (tanda 2)
- Worktrees desde `fdfe03a` (punta con T24 y T20a integradas), verificados: rama, HEAD, limpio y `tasks.md` presente. Archivos disjuntos por módulo (`posts`, `albums`, `media`); cada uno con su propio `test/audit-atomic/*.test.ts` y sin helper compartido.
- Encargos: `dispatch/T20{b,c,d}-implementer.md` → `f001-t20b-impl`, `f001-t20c-impl` y `f001-t20d-impl` (3 implementers, el tope).
- Codex: 32 % usado (ventana hasta 22:42 CST).

### 2026-11-28 18:06 CST (America/Mexico_City) — T20a integrada (`hecha`)
- Revisión: `f001-t20a-rev` → aprobado (informe en `checkpoints/T20a-review.md`).
- Integración: cherry-pick → `d8b5cbb` `ce0d5ae`, sin conflictos.
- Suite integrada en la raíz: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → exit 0; `scripts/sdd/check.sh` → OK (packages/shared test: Tests 131 passed (131);packages/db test: Tests 56 passed (56);packages/server test: Tests 1016 passed (1016);).
- Evidencia: CA-19 (parte T20a): `test/audit-atomic/audit.test.ts` 8/8 en D1 de Miniflare. H1 (menor, cobertura de `action`/`entityType`) verificado por el coordinador y trasladado a T20f; un intercambio lo rechazaría el `CHECK` de `audit_log`.
- Limpieza: terminal `f001-t20a-rev` cerrada; worktree `001-T20a` retirado (rama conservada).
- Desbloqueo: T20b T20c T20d T20e → `lista`.

### 2026-11-28 18:05 CST (America/Mexico_City) — T24 integrada (`hecha`)
- Revisión: `f001-t24-rev` → aprobado (informe en `checkpoints/T24-review.md`).
- Integración: cherry-pick → `638583c` `4b590a6`, sin conflictos.
- Suite integrada en la raíz: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → exit 0; `scripts/sdd/check.sh` → OK (packages/shared test: Tests 131 passed (131);packages/db test: Tests 56 passed (56);packages/server test: Tests 1008 passed (1008);).
- Evidencia: CA-22: `pnpm audit --prod` → 0 avisos en la raíz tras integrar; `why --prod drizzle-kit` vacío; suite integrada en verde.
- Limpieza: terminal `f001-t24-rev` cerrada; worktree `001-T24` retirado (rama conservada).
- Desbloqueo: T23 → `lista`.

### 2026-11-28 18:01 CST (America/Mexico_City) — T20a implementer hecho, verificado; despacho del reviewer
- `f001-t20a-impl` en `hecho`, commits `5385b51` y `9d0a993`, worktree limpio. Diff solo en `audit/{service,repository}.ts`, `test/audit-atomic/audit.test.ts`, `docs/api/audit.md` y el checkpoint.
- Verificación del coordinador: diff leído (`auditInsert` síncrona; `record` = `await auditInsert`; variante condicional `INSERT … SELECT … FROM (SELECT 1) WHERE changes() > 0`); `test -- audit-atomic` 8/8. Pido al reviewer que confirme el mapeo por posición de las columnas del `INSERT … SELECT`.
- Despacho: T20a reviewer → `f001-t20a-rev` (`dispatch/T20a-reviewer.md`).

### 2026-11-28 18:00 CST (America/Mexico_City) — T24 implementer hecho, verificado; despacho del reviewer
- `f001-t24-impl` (sesión `01a22495-98bb-7062-814a-71c7ce55a17a`) en `hecho`, commits `d4311d5` y `53ddb68`, árbol limpio. Alcance: `.pnpmfile.cjs`, `README.md`, `pnpm-lock.yaml` y el checkpoint.
- Verificación del coordinador en el worktree: diff del lockfile con solo la arista `better-auth → drizzle-kit` y `pnpmfileChecksum`; `pnpm install --frozen-lockfile` OK; `pnpm audit --prod` → "No known vulnerabilities found"; `why --prod drizzle-kit` vacío (queda en dev de `@fo/db` y del CLI); `pnpm lint && pnpm typecheck` OK; `test -- auth` 260/260.
- Despacho: T24 reviewer → `f001-t24-rev` (`dispatch/T24-reviewer.md`), con el implementer detenido.

### 2026-11-28 17:55 CST (America/Mexico_City) — PLAN2 aceptado; despacho de T20a y T24
- PLAN2 (`f001-plan2`, sesión `01a22489-72ab-7913-8cdd-ac13dd612d09`) terminó en `hecho`. Agregó la sección *Seguimiento 2026-11-28* al plan, con el inventario de 23 llamadas a `record` y un spike en D1 de Miniflare (9/9 verde) que prueba `changes() > 0` adyacente y el rollback por *trigger*. Para T24 encontró un *hook* `readPackage` que deja `audit --prod` en 0: el override `"-"` no sirve en pnpm 11.4. Revisado contra la constitución y los ADR 0018/0022/0024: sin objeciones. Terminal cerrada.
- Coordinador: ADR-0024 y `PROYECTO.md` §7.4 alineados (`d9348e1`). Plan comprometido (`42d416d`); tablero con T20a–T20f, T21, T23 y T24 (`304e7a4`, commit base).
- Despachos (worktrees verificados: rama, HEAD `304e7a4`, limpio, `tasks.md` presente): T20a → `f001-t20a-impl` y T24 → `f001-t24-impl`, con archivos disjuntos. Encargos: `dispatch/T20a-implementer.md` y `dispatch/T24-implementer.md`.

### 2026-11-28 17:41 CST (America/Mexico_City) — revisión del usuario y despacho de PLAN2
- El usuario eligió T20 → A (solo servicios; Better Auth es un riesgo aceptado), T21 → C con botón para actualizar el contenido, y confirmó S-13 con la regla de auditoría y pruebas. Pidió además un spike de Superforms/shadcn-svelte con SvelteKit 3 y revisar `drizzle-kit` en `pnpm audit --prod`. Rama nueva, commits atómicos y PR al final.
- Verificación del coordinador: `drizzle-kit` ya está en `devDependencies` de `@fo/db`. El aviso entra por `better-auth>drizzle-kit`, un *peer* opcional (`pnpm why esbuild --prod`). La auditoría de `users` (rol, bloqueo, contraseña) pasa por la API interna de Better Auth y después por `record`, así que no cabe en el mismo batch.
- Commits: `0b69b82` (MEMORY), `bf71d41` (spec: CA-19…CA-22, S-13, S-14, contrato).
- Despacho: PLAN2 planner → `f001-plan2`, cwd en la raíz del repo, rama `feat/001-seguimiento`, base `bf71d41`, encargo `dispatch/PLAN2-planner.md`. Solo puede editar `plan.md` (sección al final) y `checkpoints/PLAN2.md`.

### 2026-11-28 13:35 CST (America/Mexico_City) — PR abiertos y merge autorizado
- PR #1 (`chore/sdd-bootstrap` → `main`) y PR #2 (`feat/001-api-mvp`, apilado) abiertos a petición del usuario; CI del #2 en verde (run 46181300148, 2m19s). El usuario pidió fusionarlos: #1 primero, luego el #2 con base `main`, ambos con merge commit.

### 2026-11-28 13:21 CST (America/Mexico_City) — push autorizado por el usuario
- Petición explícita del usuario: "agrégalo al repo https://github.com/Draggodeidad/cms-fuerza-obradorista.git". Remoto vacío; `gh` autenticado como Draggodeidad; sin archivos sensibles rastreados ni `.dev.vars` en el historial. Se añade `origin` y se suben `main`, `chore/sdd-bootstrap` y `feat/001-api-mvp`. Sin PR (pendiente de confirmar con el usuario).

### 2026-11-28 13:14 CST (America/Mexico_City) — REPORTE FINAL de la feature 001 (API del MVP)

**1. Tareas**

| ID | Estado | Commits integrados | Revisión |
|----|--------|--------------------|----------|
| T00 Foundation | hecha | `1656237` `13d4b53` `62e05ad` | aprobado |
| T01 Esquema/migraciones | hecha | `35aeb45` `499d5f9` | aprobado (nota: NOT NULL en PK) |
| T02 Contratos shared | hecha | `0de848d` `322d786` | aprobado |
| T03 Contenido/embeds | hecha | `6c88b42` `3e0649b` `16ae12b` | aprobado |
| T04 Núcleo servidor | hecha | `b711680` `ab86521` `f39908f` `1fa0e84` `f001f1d` | cambios (R1 stack en logs) → aprobado |
| T05 Auth | hecha | `b110efa`…`78f5169` (6) | cambios (H1 2FA sin login_failed) → aprobado |
| T06 Lectura pública | hecha | `6445733` `143f510` | aprobado |
| T07 CI | hecha | `3fa1985` `58ce9d9` | aprobado |
| T08 Usuarios | hecha | `a437b2c` `721a029` | aprobado (H1 menor → T19) |
| T09 Medios | hecha | `8e7492f` `ee9d75e` `f7bb101` `802dd66` `9878f78` `0dfd857` | cambios (H1 cabeceras, H3 borrado R2) → aprobado |
| T10 Notas CRUD | hecha | `b6322c4` `082f2cc` | aprobado (H1 menor slug → T11) |
| T11 Notas estados | hecha | `1f31780` `2bff6a1` `6a77f2c` `769fd03` `6635095` | cambios (H1 HTML al publicar; slug 200) → aprobado |
| T12 Galería | hecha | `7ba4b3b` `f32190a` `ff436c5` `bb25407` | cambios (slug 200) → aprobado |
| T13 Redes | hecha | `4ad2b04` `42f4089` `0337435` `8e66def` | cambios (URL con espacios/credenciales) → aprobado |
| T14 Datos del sitio | hecha | `aad2a12` `187431a` | aprobado |
| T15 Bitácora | hecha | `0b1f86a` `73312d2` `d35523e` `d13799b` | cambios (metadata inválida → 500) → aprobado |
| T16 Endurecimiento | hecha | `d11774d`…`f5e1119` (9) | cambios (R1 inventario auth, R2 matriz) → aprobado |
| T17 fix(deps) SvelteKit 3 | hecha | `47d3f51` `74d1025` | aprobado |
| T18 fix(auth) auditoría de cuenta | hecha | `292f319` `f444215` | aprobado |
| T19 fix(users) carrera último admin | hecha | `94437d9` `2ebf9b5` | aprobado |
| T20 Bitácora atómica | **bloqueada** | — | — |
| T21 Alt vigente en HTML publicado | **bloqueada** | — | — |
| T22 fix(auth) lista blanca | hecha | `ff94ff9` `e900e02` | aprobado (nota de redacción) |

**2. Criterios de aceptación** (pruebas en `packages/*/test/**`; suite integrada en la raíz y en clon limpio, 13:12–13:13 CST)
- CA-1: suite completa en verde desde clon limpio; `test/health.test.ts`; `/api/health` 200 por `hooks.server.ts` en `vite dev` :5316 (13:13) y :5310 (10:16, 10:35).
- CA-2: `packages/db/test/schema.test.ts` (56); `db:generate` sin cambios; migración 0000–0002 ×2 desde cero (13:13).
- CA-3: `packages/shared/test/contracts.test.ts` (53 de 131).
- CA-4: `packages/shared/test/content.test.ts` + `packages/server/test/content/render.test.ts`.
- CA-5: `packages/server/test/core/**` (16).
- CA-6/CA-7: `test/auth/**` (`auth.test.ts`, `account-audit.test.ts`, `allowlist.test.ts`; 260); prueba manual de T05 en :5315; `db:seed-admin` + login real en el smoke (13:13).
- CA-8: `test/public/reader.test.ts` (10).
- CA-9: `.github/workflows/ci.yml` + los mismos comandos en local (13:12–13:13).
- CA-10: `test/users/**` (17, incl. `last-admin-race.test.ts`).
- CA-11: `test/media/media.test.ts` (39).
- CA-12: `test/posts/posts.test.ts`. CA-13: `test/posts-state/posts-state.test.ts` (posts total 43).
- CA-14: `test/albums/albums.test.ts` (21). CA-15: `test/social/social.test.ts` (28). CA-16: `test/settings/settings.test.ts` (12). CA-17: `test/audit/audit.test.ts` (25).
- CA-18: `test/hardening/**` (509: matriz de permisos de todas las rutas e inventario de auth contra `createAuth().api`, logs, cobertura de auditoría, contratos) + clon limpio: install, lint, typecheck, test, build, migración ×2, seed-admin, `api:smoke` OK, `pnpm audit --prod` sin altas/críticas (13:13).

**3. Pruebas integradas (raíz y clon limpio @ `f5e1119`)**: lint ✓ · typecheck ✓ (svelte-check 0/0) · test ✓ 131 shared + 56 db + 1008 server · build ✓ · `api:smoke` ✓ · migración desde cero ×2 ✓ · `pnpm audit --prod`: 1 moderada (esbuild ≤ 0.24.2 vía better-auth > drizzle-kit), `--audit-level high` → 0 · `scripts/sdd/check.sh` ✓.

**4. Pendientes / bloqueadas**
- T20 (bitácora atómica): bloqueo = decisión de diseño transversal. Desbloquea: el usuario elige A (`record` como sentencia + `db.batch` en cada servicio) o B (aceptar y documentar en ADR-0024).
- T21 (alt vigente en HTML publicado): bloqueo = decisión de diseño. Desbloquea: el usuario elige A (re-render en la lectura pública), B (re-render al editar el medio; rompe ADR-0022) o C (aceptar y avisar en el panel).
- Notas menores sin tarea: aviso moderado de esbuild (cadena de drizzle-kit); redacción de `docs/api/auth.md` sobre segmentos `..` (revisión de T22).

**5. Supuestos a confirmar antes del frontend**: **S-13** (lista blanca de `/api/auth/*`: sin `update-user`, `list-sessions`, `generate-backup-codes`…; el panel de cuenta necesitará ampliarla); slug ≤ 200 (MEMORY); S-3 (categorías solo renombrar), S-4 (transiciones de álbum), S-5 (ISO/UUID v7), S-6 (admin no desactiva 2FA; Turnstile en login y cambio de contraseña), S-7 (`must_change_password`), S-8 (restaurar y restablecer como `update`), S-10 (patrones de Facebook; sin enlaces cortos), S-11 (5 MB; 5 intentos/min); SvelteKit 3 con `env`/`waitUntil` de `cloudflare:workers` (nota en ADR-0002). Fuera de alcance: despliegue a staging (requiere la cuenta de Cloudflare y los IDs de D1/R2), PR de `chore/sdd-bootstrap` antes del de `feat/001-api-mvp` (S-1), lefthook y CSP con el frontend.

### 2026-11-28 13:13 CST (America/Mexico_City) — T16 integrada (`hecha`)
- Revisión: `f001-t16-rev` → aprobado (informe en `checkpoints/T16-review.md`).
- Integración: cherry-pick → `d11774d`…`f5e1119` (9 commits), sin conflictos.
- Suite integrada en la raíz: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → exit 0; `scripts/sdd/check.sh` → OK (packages/shared test: Tests 131 passed (131);packages/db test: Tests 56 passed (56);packages/server test: Tests 1008 passed (1008);).
- Evidencia: CA-18 (validación integrada del coordinador en clon limpio de `feat/001-api-mvp` @ `f5e1119`, 13:12–13:13 CST): install congelado, lint, typecheck, test (131/56/1008), build → exit 0; `db:migrate:local` ×2 (6 filas ✅; segunda 'No migrations to apply'); `db:seed-admin` OK; `vite dev` :5316 + `pnpm api:smoke` → 'API smoke OK: login, contraseña temporal, 2FA, notas, medios, álbum, redes, ajustes y bitácora'; `pnpm audit --prod` 1 moderada (esbuild vía drizzle-kit), `--audit-level high` → 0; `check.sh` OK; logs sin correo, cookie, URI TOTP ni secreto. `test/hardening/**` (509): matriz de permisos de todas las rutas + inventario de auth contra `createAuth().api`, logs, cobertura de auditoría, contratos. Revisión 1: cambios (R1 lista blanca de auth → S-13/T22; R2 matriz); re-revisión: aprobado. Defectos: D1 → T18, D4 → T19, D2 → T20 y D3 → T21 (bloqueadas).
- Limpieza: terminal `f001-t16-rev` cerrada; worktree `001-T16` retirado (rama conservada).

### 2026-11-28 13:08 CST (America/Mexico_City) — T16 rebasada → re-revisión
- T22 integrada (`ff94ff9`, `e900e02`); suite integrada 131/56/499.
- El coordinador rebasó `feat/001-t16-hardening` de `1067fcc` a `6bf7eb4` (9 commits, sin conflictos). En el worktree: `pnpm --filter @fo/server test -- hardening` → **509/509** (13:07 CST).
- Re-revisión acotada de R1 y R2 con `f001-t16-rev`.

### 2026-11-28 13:07 CST (America/Mexico_City) — T22 integrada (`hecha`)
- Revisión: `f001-t22-rev` → aprobado (informe en `checkpoints/T22-review.md`).
- Integración: cherry-pick → `ff94ff9 e900e02 `, sin conflictos.
- Suite integrada en la raíz: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → exit 0; `scripts/sdd/check.sh` → OK (packages/shared test: Tests 131 passed (131);packages/db test: Tests 56 passed (56);packages/server test: Tests 499 passed (499);).
- Evidencia: CA-7/CA-18: `packages/server/test/auth/allowlist.test.ts` (los 9 pares de S-13 permitidos; todo descriptor HTTP de `createAuth(...).api` no permitido → 404 para anónimo/editor/admin sin llegar a Better Auth ni auditar; variantes de normalización). Revisión: aprobado con nota de redacción (`Request` normaliza `..`/`%2e` antes del filtro; sin exposición adicional).
- Limpieza: terminal `f001-t22-rev` cerrada; worktree `001-T22` retirado (rama conservada).

### 2026-11-28 13:01 CST (America/Mexico_City) — T22 → revisión; cambios de T16 entregados
- T22: `f001-t22-impl` (t3v) `0dca392`, `e20eb38`. Verificación propia: diff `1067fcc..HEAD` en `src/auth/**`, `test/auth/allowlist.test.ts`, `docs/api/auth.md` y checkpoint; `allowedAuthEndpoints` = los 9 pares de S-13; auth 260/260, server 499/499, lint y typecheck → exit 0. Se lanza `f001-t22-rev`.
- T16: `f001-t16-impl` (t3w) `c268ac1`, `21e5fb7` (R1 + R2 + reporte). Hardening 394/509; los 115 fallos son de la lista blanca pendiente de T22 (sin skip). Se re-revisará tras integrar T22 y rebasar.

### 2026-11-28 12:53 CST (America/Mexico_City) — T22 y cambios de T16 despachados
- T18 integrada (`292f319`, `f444215`). T22 creada (lista blanca S-13); worktree `001-T22` desde `1067fcc` verificado.
- T16: el coordinador rebasó `feat/001-t16-hardening` de `c3e25db` a `1067fcc` (7 commits, sin conflictos; rama local no compartida). En el worktree, `pnpm --filter @fo/server test -- hardening` → **269/269** (D1 resuelto por T18). Encargo `dispatch/T16-implementer-cambios.md` (R1 + R2 + reporte).
- En paralelo: T22 (`src/auth/**`, `test/auth/**`, `docs/api/auth.md`) / T16 (`test/hardening/**`, checkpoint). Disjuntos.

### 2026-11-28 12:51 CST (America/Mexico_City) — T18 integrada (`hecha`)
- Revisión: `f001-t18-rev` → aprobado (informe en `checkpoints/T18-review.md`).
- Integración: cherry-pick → `292f319 f444215 `, sin conflictos.
- Suite integrada en la raíz: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → exit 0; `scripts/sdd/check.sh` → OK (packages/shared test: Tests 131 passed (131);packages/db test: Tests 56 passed (56);packages/server test: Tests 273 passed (273);).
- Evidencia: CA-18 (auditoría de cuenta): `packages/server/test/auth/account-audit.test.ts` (cinco mutaciones con `update` + `metadata.change` fijo; rechazos sin fila; login pendiente intacto). Revisión: aprobado.
- Limpieza: terminal `f001-t18-rev` cerrada; worktree `001-T18` retirado (rama conservada).

### 2026-11-28 12:50 CST (America/Mexico_City) — revisión T16: cambios; decisión S-13 (lista blanca de auth)
- `f001-t16-rev` (t3p) → **cambios** (informe `checkpoints/T16-review-r1.md`).
  - R1 (bloqueante) **confirmado** leyendo `src/auth/better-auth.ts:43`: `isBlockedAuthPath` es una lista negra; `update-user`, `revoke-sessions`, `revoke-session`, `generate-backup-codes`, `list-sessions` (y otros de Better Auth) responden sin contrato ni auditoría, y el inventario de `test/hardening/routes.ts` no los detecta.
  - R2 (menor) aceptado: la matriz manda `{}` a rutas de sesión y acepta el mismo 400 para anónimo y editor.
- **Decisión S-13** (MEMORY.md): `/api/auth/*` = lista blanca del contrato de la spec; resto → 404. Se pliega en T18 (mismos archivos) tras su veredicto. Después T16 (cambios): inventario contrastado con `createAuth(...).api` (cada endpoint está permitido con contrato o responde 404) + R2.
- T19 integrada (`94437d9`, `2ebf9b5`).

### 2026-11-28 12:50 CST (America/Mexico_City) — T19 integrada (`hecha`)
- Revisión: `f001-t19-rev` → aprobado (informe en `checkpoints/T19-review.md`).
- Integración: cherry-pick → `94437d9 2ebf9b5 `, sin conflictos.
- Suite integrada en la raíz: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → exit 0; `scripts/sdd/check.sh` → OK (packages/shared test: Tests 131 passed (131);packages/db test: Tests 56 passed (56);packages/server test: Tests 262 passed (262);).
- Evidencia: CA-10 (concurrencia): `packages/server/test/users/last-admin-race.test.ts` (dos `asAdmin()` por HTTP, sincronizadas antes del UPDATE; exige 2xx + 409 `LAST_ADMIN` en rol y bloqueo; control negativo documentado). Revisión: aprobado.
- Limpieza: terminal `f001-t19-rev` cerrada; worktree `001-T19` retirado (rama conservada).

### 2026-11-28 12:48 CST (America/Mexico_City) — T18 → revisión
- `f001-t18-impl` (t3q): `a5cfbbd`, `2fec8b3` (corrigió un hash mal transcrito en su primer aviso). Verificación propia: diff `949fd47..HEAD` = `auth/handler.ts`, `test/auth/account-audit.test.ts`, `docs/api/auth.md` y checkpoint; auth 34/34, server 273/273, lint y typecheck → exit 0; `metadata.change` con los cinco valores del contrato.

### 2026-11-28 12:47 CST (America/Mexico_City) — T19 → revisión
- `f001-t19-impl` (t3r): `823b000`, `383d837`. Verificación propia: diff `949fd47..HEAD` solo en `test/users/**` y checkpoint; users 17/17, lint y typecheck → exit 0. Cuota 26 % usado (reinicio 17:28).

### 2026-11-28 12:42 CST (America/Mexico_City) — resultado T16; defectos → T18–T21
- `f001-t16-impl` (t3n) "bloqueado" por D1. Verificación propia: 7 commits (`f6c6552`…`a90ad72`); diff `c3e25db..HEAD` = `test/hardening/**`, `scripts/api-smoke.mjs`, `README.md` y checkpoint (alcance OK). Según su checkpoint: hardening 265 OK / 4 fallos (solo D1), smoke HTTP :5316 OK, migración ×2, seed, build, lint y typecheck OK en clon limpio.
- Defectos: **D1** (alta) auth sin auditoría de 2FA/contraseña/sesiones → **T18** `fix(auth)` (contrato de `audit-coverage.test.ts` leído y copiado al encargo). **D4** (media) prueba de carrera de T08 → **T19**. **D2** (bitácora no atómica) → **T20 bloqueada** (decisión del usuario, opciones A/B en la tarjeta). **D3** (alt obsoleto en HTML publicado) → **T21 bloqueada** (decisión del usuario, opciones A/B/C).
- Despachos: reviewer `f001-t16-rev` (con las 4 rojas de D1 esperadas); `f001-t18-impl` y `f001-t19-impl` desde `949fd47`.
- Plan de cierre: integrar T18 y T19 → rebasar `feat/001-t16-hardening` sobre la punta → hardening en verde → integrar T16 → re-correr la validación de T16 (clon limpio + smoke) y marcar `hecha`.

### 2026-11-28 12:33 CST (America/Mexico_City) — T16: primer defecto reportado
- `f001-t16-impl` (t3n): `two-factor/enable`, `change-password` y `revoke-other-sessions` responden 200 sin fila en `audit_log` (CA-18; dueño: `src/auth/**`, zona de T05). Se agrupará con el resto de defectos del reporte de T16 en tareas `fix` T18+.
- Cuota Codex: la ventana volvió a reiniciarse (4 % usado, reinicio 17:28 CST).

### 2026-11-28 12:27 CST (America/Mexico_City) — despacho T16
- T06–T15 y T17 `hecha`; suite integrada en verde en `c3e25db` (131/56/262); `pnpm audit --prod --audit-level high` → 0. Sin terminales ni worktrees sobrantes.
- Worktree `001-T16` desde `c3e25db` verificado (rama `feat/001-t16-hardening`, HEAD = punta, status vacío, tasks.md). Encargo `dispatch/T16-implementer.md`; puerto dev 5316 (en el clon).
- Cuota Codex: 78 % usado (reinicio 17:04 CST); por encima del umbral; se pide al worker checkpoint y commits frecuentes.

### 2026-11-28 12:26 CST (America/Mexico_City) — T15 integrada (`hecha`)
- Revisión: `f001-t15-rev` → aprobado (informe en `checkpoints/T15-review.md`).
- Integración: cherry-pick → `0b1f86a 73312d2 d35523e d13799b `, sin conflictos.
- Suite integrada en la raíz: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → exit 0; `scripts/sdd/check.sh` → OK (packages/shared test: Tests 131 passed (131);packages/db test: Tests 56 passed (56);packages/server test: Tests 262 passed (262);).
- Evidencia: CA-17: `packages/server/test/audit/audit.test.ts` (25 pruebas: paginación más reciente primero, filtros, metadata como objeto y `null` si es inválida sin perder filas, editor 403, ninguna ruta de escritura/borrado, matriz de permisos). Revisión 1: cambios (H1 confirmado); re-revisión: aprobado.
- Limpieza: terminal `f001-t15-rev` cerrada; worktree `001-T15` retirado (rama conservada).
- Desbloqueo: T16 → `lista`.

### 2026-11-28 12:26 CST (America/Mexico_City) — T13 integrada (`hecha`)
- Revisión: `f001-t13-rev` → aprobado (informe en `checkpoints/T13-review.md`).
- Integración: cherry-pick → `4ad2b04 42f4089 0337435 8e66def `, sin conflictos.
- Suite integrada en la raíz: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → exit 0; `scripts/sdd/check.sh` → OK (packages/shared test: Tests 131 passed (131);packages/db test: Tests 56 passed (56);packages/server test: Tests 237 passed (237);).
- Evidencia: CA-15: `packages/server/test/social/social.test.ts` (28 pruebas: CRUD, ocultar, borrar, orden exacto, plataforma de lista cerrada, URL https validada sobre la cadena original sin espacios ni credenciales, editor 403, auditoría, matriz de permisos). Revisión 1: cambios (validación de URL confirmada); re-revisión: aprobado.
- Limpieza: terminal `f001-t13-rev` cerrada; worktree `001-T13` retirado (rama conservada).

### 2026-11-28 12:23 CST (America/Mexico_City) — T11 integrada (`hecha`)
- Revisión: `f001-t11-rev` → aprobado (informe en `checkpoints/T11-review.md`).
- Integración: cherry-pick → `1f31780 2bff6a1 6a77f2c 769fd03 6635095 `, sin conflictos.
- Suite integrada en la raíz: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → exit 0; `scripts/sdd/check.sh` → OK (packages/shared test: Tests 131 passed (131);packages/db test: Tests 56 passed (56);packages/server test: Tests 209 passed (209);).
- Evidencia: CA-13: `packages/server/test/posts-state/posts-state.test.ts` (requisitos de publicación con faltantes, `published_at` solo la primera vez, `PATCH publishedAt`, transiciones válidas/409, DELETE admin, auditoría con restore, HTML regenerado al publicar con alt corregido incl. anidadas, slug ≤ 200 legible en público) + `test/posts/**` de T10 en verde. Revisión 1: cambios (H1 HTML al publicar confirmado; + slug 200 por decisión del coordinador); re-revisión: aprobado.
- Limpieza: terminal `f001-t11-rev` cerrada; worktree `001-T11` retirado (rama conservada).

### 2026-11-28 12:22 CST (America/Mexico_City) — T13 y T15 cambios entregados → re-revisión; T11 aprobada
- T13: `6cd73de` + `df04a32`; verificación propia: social 28/28, server 161/161, lint/typecheck OK; sonda `tsx`: espacio inicial, espacio en ruta y credenciales → rechazados; `https://example.com/ok` → aceptada.
- T15: `8945236` + `dcb0cab`; verificación propia: audit 25/25, server 158/158, lint/typecheck OK.
- T11: re-revisión `f001-t11-rev` (t3j) → **aprobado**; se integra a continuación.

### 2026-11-28 12:17 CST (America/Mexico_City) — T13 y T15: cambios; T11 → re-revisión
- T13: `f001-t13-rev` (t3b) → **cambios** (informe `checkpoints/T13-review-r1.md`). Hallazgo 1 **confirmado** por el coordinador con `tsx`: el esquema acepta `https://example.com/a b` y `https://user:pass@example.com`. Encargo `dispatch/T13-implementer-cambios.md`.
- T15: `f001-t15-rev` (t3f) → **cambios** (informe `checkpoints/T15-review-r1.md`). H1 **confirmado** leyendo `audit/service.ts:56` (`JSON.parse` + `parse` sin recuperación por fila → 500 de página). Encargo `dispatch/T15-implementer-cambios.md`.
- T11: `f001-t11-impl` (t3d) entregó H1 (`40403c5`) y slug 200 (`995151f`) + `6afd671`. Verificación propia: diff `a089031..HEAD` en el alcance; posts 43/43, server 120/120, lint y typecheck → exit 0. Re-revisión acotada.

### 2026-11-28 12:15 CST (America/Mexico_City) — T12 integrada (`hecha`)
- Revisión: `f001-t12-rev` → aprobado (informe en `checkpoints/T12-review.md`).
- Integración: cherry-pick → `7ba4b3b f32190a ff436c5 bb25407 `, sin conflictos.
- Suite integrada en la raíz: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → exit 0; `scripts/sdd/check.sh` → OK (packages/shared test: Tests 131 passed (131);packages/db test: Tests 56 passed (56);packages/server test: Tests 183 passed (183);).
- Evidencia: CA-14: `packages/server/test/albums/albums.test.ts` (21 pruebas: CRUD con slug ≤ 200, fecha y lugar, 409 `EDIT_CONFLICT`, fotos existentes, orden exacto, pie, quitar con portada → null, portada del álbum, transiciones y requisitos de publicación, DELETE admin, auditoría, matriz de permisos, publicado legible por `getAlbumBySlug`). Revisión 1: cambios (límite de slug confirmado; decisión: 200); re-revisión: aprobado.
- Limpieza: terminal `f001-t12-rev` cerrada; worktree `001-T12` retirado (rama conservada).

### 2026-11-28 12:14 CST (America/Mexico_City) — T08 integrada (`hecha`)
- Revisión: `f001-t08-rev` → aprobado (informe en `checkpoints/T08-review.md`).
- Integración: cherry-pick → `a437b2c 721a029 `, sin conflictos.
- Suite integrada en la raíz: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → exit 0; `scripts/sdd/check.sh` → OK (packages/shared test: Tests 131 passed (131);packages/db test: Tests 56 passed (56);packages/server test: Tests 162 passed (162);).
- Evidencia: CA-10: `packages/server/test/users/users.test.ts` (17 pruebas: listar con filtros, crear con temporal ≥ 12 y `mustChangePassword`, rol, ban con revocación de sesiones, unban, restablecer, 409 `LAST_ADMIN` incl. guard SQL concurrente, 403 `SELF_ACTION_FORBIDDEN`, editor 403, auditoría). Revisión: aprobado con H1 **menor** (la prueba de carrera no aísla el guard SQL; sin defecto funcional) → seguimiento en T16.
- Limpieza: terminal `f001-t08-rev` cerrada; worktree `001-T08` retirado (rama conservada).

### 2026-11-28 12:13 CST (America/Mexico_City) — T15 → revisión
- Informe "hecho" de `f001-t15-impl` (t37). Verificación propia: commits `56c3b0f`, `84a7d3c`; diff `8e45514..HEAD` = 7 archivos en el alcance; `record` sin cambios; audit 24/24, server 157/157, lint y typecheck → exit 0. Se lanza `f001-t15-rev`. T08: reviewer → aprobado (por integrar).

### 2026-11-28 12:12 CST (America/Mexico_City) — T13 → revisión; T12 → re-revisión; T11 cambios lanzados
- T13: informe "hecho" de `f001-t13-impl` (t35). Verificación propia: commits `0f11f0e`, `d2c9577`; diff `fce9a64..HEAD` = 7 archivos en el alcance; social 12/12, server 145/145, lint y typecheck → exit 0.
- T12: `f001-t12-impl` (t38) corrigió el límite de slug (`dace247`, `f7b8cd5`). Verificación propia: diff `331bc68..HEAD` en el alcance; albums 21/21, server 115/115, lint y typecheck → exit 0. Re-revisión acotada.
- Con T13 y T12 cerrados quedan 2 implementers (T15 y el nuevo de T11): se lanza `f001-t11-impl` con `dispatch/T11-implementer-cambios.md`. Vuelve a cumplirse el tope de 3.

### 2026-11-28 12:10 CST (America/Mexico_City) — T14 integrada (`hecha`)
- Revisión: `f001-t14-rev` → aprobado (informe en `checkpoints/T14-review.md`).
- Integración: cherry-pick → `aad2a12 187431a `, sin conflictos.
- Suite integrada en la raíz: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → exit 0; `scripts/sdd/check.sh` → OK (packages/shared test: Tests 131 passed (131);packages/db test: Tests 56 passed (56);packages/server test: Tests 145 passed (145);).
- Evidencia: CA-16: `packages/server/test/settings/settings.test.ts` (12 pruebas: GET/PUT admin, contenido validado con HTML generado, medios existentes, `hero_cta_url` https o relativa, 409 con `updatedAt` viejo, editor 403, auditoría `update site_settings`, matriz de permisos).
- Limpieza: terminal `f001-t14-rev` cerrada; worktree `001-T14` retirado (rama conservada).

### 2026-11-28 12:09 CST (America/Mexico_City) — T08 → revisión
- Informe "hecho" de `f001-t08-impl` (t33). Verificación propia: commits `d64ca83`, `4167b19`; diff `9f073d1..HEAD` = 7 archivos en el alcance; users 17/17, server 111/111, lint y typecheck → exit 0. Implementers activos tras cerrarlo: 3 (T12, T13, T15) → T11 sigue esperando hueco. Cuota 17 % usado (reinicio 17:04).

### 2026-11-28 12:07 CST (America/Mexico_City) — revisión T11: cambios; tope de implementers excedido
- `f001-t11-rev` (t32) → **cambios** (informe en `checkpoints/T11-review-r1.md`). H1 **confirmado** leyendo `transitionPost`: `publish` valida el alt actual pero no regenera `contentHtml` (se publica el alt viejo; IV.5). Encargo `dispatch/T11-implementer-cambios.md` = H1 + límite de slug 200 en `posts` (decisión de la revisión de T12).
- Incidencia del coordinador: al relanzar T12 (cambios) quedaron **4 implementers** activos (T08, T12, T13, T15), uno sobre el tope de 3. No se interrumpe a nadie; T11 (cambios) espera al primer hueco.
- Nota para T16/usuario: aunque `publish` regenere el HTML, editar el alt de un medio **después** de publicar deja el HTML público desactualizado hasta la siguiente edición de la nota. Se anota como mejora pendiente (re-render al editar medios o al leer).

### 2026-11-28 12:06 CST (America/Mexico_City) — revisión T12: cambios (límite de slug)
- `f001-t12-rev` (t34) → **cambios** (informe en `checkpoints/T12-review-r1.md`). Hallazgo 1 **confirmado**: `schemas/albums.ts` permite slug ≤ 300 y `availableSlug` no trunca; `schemas/public.ts` (T06) exige `max(200)` → un álbum publicado con slug de 201–300 no se abre en el sitio.
- El mismo desajuste existe en `posts`: `schemas/posts.ts` `max(300)` y `availableSlug` de T11 recorta a 300. **Decisión:** máximo único de slug = **200** (MEMORY.md). T12 → `cambios` (`dispatch/T12-implementer-cambios.md`); para `posts` se añadirá a T11 tras su veredicto (mismos archivos).

### 2026-11-28 12:06 CST (America/Mexico_City) — T14 → revisión; despacho T15; cuota
- T14: informe "hecho" de `f001-t14-impl` (t31). Verificación propia: commits `b8ef011`, `e755de9`; diff `3281efa..HEAD` = 7 archivos en el alcance; settings 12/12, server 106/106, lint y typecheck → exit 0. Se lanza `f001-t14-rev`.
- Cuota Codex: la ventana de 5 h volvió a reiniciarse hacia las 12:04 (lecturas coherentes en 5 sesiones: 4–7 % usado, reinicio 17:04). Antes del reinicio llegó a 77 % usado y se pausó T15 brevemente.
- T15: worktree `001-T15` desde `8e45514` verificado (rama `feat/001-t15-audit-read`). Encargo `dispatch/T15-implementer.md`. Disjunto: `modules/audit/routes.ts` + lectura nueva en `audit/{service,repository}.ts` (sin cambiar `record`).

### 2026-11-28 12:03 CST (America/Mexico_City) — despacho T13
- Worktree `001-T13` desde `fce9a64` verificado (rama `feat/001-t13-social`, HEAD = punta, status vacío, tasks.md). Encargo `dispatch/T13-implementer.md`. Archivos disjuntos (`modules/social` sin `public-*`, `schemas/social.ts`).

### 2026-11-28 12:02 CST (America/Mexico_City) — T12 → revisión
- Informe "hecho" de `f001-t12-impl` (t2z). Verificación propia: commits `5b29f66`, `331bc68`; diff `6597e3b..HEAD` = 7 archivos en el alcance; albums 16/16, server 110/110, lint y typecheck → exit 0; `photos/order` antes de `photos/:mediaId`. Cuota 66 % usado.

### 2026-11-28 12:01 CST (America/Mexico_City) — T09 integrada (`hecha`)
- Revisión: `f001-t09-rev` → aprobado (informe en `checkpoints/T09-review.md`).
- Integración: cherry-pick → `8e7492f ee9d75e f7bb101 802dd66 9878f78 0dfd857 `, sin conflictos.
- Suite integrada en la raíz: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → exit 0; `scripts/sdd/check.sh` → OK (packages/shared test: Tests 131 passed (131);packages/db test: Tests 56 passed (56);packages/server test: Tests 133 passed (133);).
- Evidencia: CA-11: `packages/server/test/media/media.test.ts` (39 pruebas: magic bytes y cabeceras completas con dimensiones detectadas; 415 MIME/SVG/bytes falsos/truncados; 413 > 5 MB; claves del servidor; limpieza R2 si falla la BD; `/media/*` immutable o 404; biblioteca paginada/búsqueda; PATCH alt/credit; usage; DELETE 409 con usos o 204 con reintento si falla R2; matriz de permisos). Revisión 1: cambios (H1, H3 confirmados; H2 descartado como transversal → MEMORY.md); re-revisión: aprobado.
- Limpieza: terminal `f001-t09-rev` cerrada; worktree `001-T09` retirado (rama conservada).

### 2026-11-28 12:00 CST (America/Mexico_City) — despacho T08
- Worktree `001-T08` desde `9f073d1` verificado (rama `feat/001-t08-users`, HEAD = punta, status vacío, tasks.md). Encargo `dispatch/T08-implementer.md`. Archivos disjuntos con T12 y T14 (`modules/users`, `schemas/users.ts`).

### 2026-11-28 12:00 CST (America/Mexico_City) — T11 → revisión
- Informe "hecho" de `f001-t11-impl` (t2y). Verificación propia: commits `9491f55`, `a089031`; diff `6597e3b..HEAD` = 7 archivos en el alcance; posts-state 25/25, posts 42/42, server 119/119, lint y typecheck → exit 0. Incluye la corrección del H1 menor de T10. Cuota 54 % usado.

### 2026-11-28 11:58 CST (America/Mexico_City) — despacho T14
- Worktree `001-T14` desde `3281efa` verificado (rama `feat/001-t14-settings`, HEAD = punta, status vacío, tasks.md). Encargo `dispatch/T14-implementer.md`. Archivos disjuntos con T11 (`modules/posts`) y T12 (`modules/albums`).

### 2026-11-28 11:57 CST (America/Mexico_City) — T09 cambios entregados → re-revisión
- `f001-t09-impl` (t2x): H1 y H3 corregidos (`b652916`, `22068a5`, `d82f886`). Verificación propia: diff `c80a987..HEAD` = `media/{images,service}.ts`, `test/media/**`, `docs/api/media.md` y checkpoint; media 39/39, server 116/116, lint y typecheck → exit 0; `deleteMedia` borra R2 antes que la fila. Cuota: 52 % usado (reinicio 16:29).

### 2026-11-28 11:51 CST (America/Mexico_City) — revisión T09: cambios; despacho T11 y T12
- `f001-t09-rev` (t2w) → **cambios** (informe en `checkpoints/T09-review-r1.md`). Verificación del coordinador:
  - H1 **confirmado** (`images.ts` `sniff`: JPEG de 3 bytes, PNG ≥ 24 con IHDR, WebP ≥ 20; dimensiones del cliente aceptadas) → requerido, con regla nueva: dimensiones leídas de la cabecera o 415.
  - H2 **descartado para T09**: la mutación y `record` no son atómicas, pero ADR-0024 pide "la misma petición", no transacción, y `posts` (T10, integrada) usa el mismo patrón; es una decisión transversal → anotada en MEMORY.md como pendiente del usuario.
  - H3 **confirmado** (`deleteMedia` borra la fila antes que R2) → requerido: R2 primero, reintento idempotente.
- Cuota Codex (de `~/.codex/sessions/*.jsonl`, `rate_limits.primary`): **35 % usado** en la ventana nueva (reinicio hacia las 11:29; siguiente a las 16:29 CST). La barra no mostraba nada desde las 11:28. Método anotado en MEMORY.md.
- Despachos: `f001-t09-impl` (cambios, `dispatch/T09-implementer-cambios.md`); T11 y T12 desde `6597e3b` (worktrees verificados). T11 incluye la corrección del H1 menor de T10 (slug > 300). Archivos disjuntos: `modules/media` / `modules/posts` / `modules/albums`.

### 2026-11-28 11:44 CST (America/Mexico_City) — T10 integrada (`hecha`)
- Revisión: `f001-t10-rev` → aprobado (informe en `checkpoints/T10-review.md`).
- Integración: cherry-pick → `b6322c4 082f2cc `, sin conflictos.
- Suite integrada en la raíz: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → exit 0; `scripts/sdd/check.sh` → OK (packages/shared test: Tests 131 passed (131);packages/db test: Tests 56 passed (56);packages/server test: Tests 94 passed (94);).
- Evidencia: CA-12: `packages/server/test/posts/posts.test.ts` (17 pruebas: borradores incompletos, slug sin acentos con sufijo, 409 `SLUG_TAKEN`, filtros y paginación ≤ 50, 409 `EDIT_CONFLICT`, redirect al cambiar slug de publicada, `content_json` validado y `content_html` generado, portada/imágenes existentes, categorías E+/A, auditoría, matriz de permisos). Revisión: aprobado con H1 **menor confirmado** (`availableSlug` puede superar 300 caracteres con el sufijo) → se corrige en T11 (mismos archivos, siguiente en serie).
- Limpieza: terminal `f001-t10-rev` cerrada; worktree `001-T10` retirado (rama conservada).
- Desbloqueo: T11 → `lista`.

### 2026-11-28 11:42 CST (America/Mexico_City) — T09 → revisión
- Informe "hecho" de `f001-t09-impl` (t2t). Verificación propia: commits `9740868`, `e1686cd`, `c80a987`; diff `7d4604b..HEAD` = 10 archivos dentro del alcance ampliado (en `core/http.test.ts` solo el caso `/media/*`: siembra R2 y usa `createApp`); media 26/26, server 103/103, lint y typecheck → exit 0. Se lanza `f001-t09-rev`.

### 2026-11-28 11:39 CST (America/Mexico_City) — T10 → revisión; T09 pide ampliar alcance
- T10: informe "hecho" de `f001-t10-impl` (t2s). Verificación propia: commits `bbe8962`, `9ef735d`; diff `7d4604b..HEAD` = 9 archivos en el alcance; posts 17/17, server 94/94, lint y typecheck → exit 0; 7 usos de `requireRole` en `routes.ts`. Se lanza `f001-t10-rev`.
- T09: `f001-t09-impl` (t2t) informa 26 pruebas de media en verde y 1 fallo fuera de alcance: `test/core/http.test.ts:281` (T04) monta `/media/example.webp` después del router real de `/media/*`, que ahora responde 404 sin el objeto en R2. **Confirmado** leyendo la prueba. Decisión: ampliar T09 con ese caso del archivo (opción 1: ninguna tarea activa lo toca): sembrar el objeto en R2 y usar la ruta real.

### 2026-11-28 11:31 CST (America/Mexico_City) — T10 bloqueado: autor `UserSummary`
- `f001-t10-impl` (t2s): el encargo pedía resolver usuarios "por su servicio", pero `modules/users/service.ts` no existe todavía (es de T08, no iniciada). Sin código editado.
- Causa: redacción del coordinador en la regla común de módulos. Decisión: el repositorio de `posts` puede leer `user` (`id`, `email`, `name`, `role`) de `@fo/db` en **solo lectura**, igual que ADR-0022 (`media.usage`) y los `public-repository` de T06. Regla común corregida en los encargos de T10 y T09 y en los borradores; registrada en MEMORY.md. Sin cambio de alcance.

### 2026-11-28 11:29 CST (America/Mexico_City) — despacho tanda 4 (T10, T09)
- Worktrees desde `7d4604b` verificados (rama, HEAD = punta, status vacío, tasks.md): `001-T10` (`feat/001-t10-posts`), `001-T09` (`feat/001-t09-media`). Archivos disjuntos (`modules/posts` + `schemas/posts.ts` / `modules/media` + `schemas/media.ts`).
- Cuota Codex 21 %: se abren solo 2 implementers; se vuelve a leer la cuota antes de abrir T12/T14/T08/T13/T15.

### 2026-11-28 11:29 CST (America/Mexico_City) — T05 integrada (`hecha`)
- Revisión: `f001-t05-rev` → aprobado (informe en `checkpoints/T05-review.md`).
- Integración: cherry-pick → `b110efa`…`78f5169` (6 commits), sin conflictos.
- Suite integrada en la raíz: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → exit 0; `scripts/sdd/check.sh` → OK (packages/shared test: Tests 131 passed (131);packages/db test: Tests 56 passed (56);packages/server test: Tests 77 passed (77);).
- Evidencia: CA-6/CA-7: `packages/server/test/auth/auth.test.ts` (23 pruebas: Turnstile ausente/inválido, cookie HttpOnly + SameSite=Lax, sign-up bloqueado, 429 tras intentos, `login`/`login_failed` incl. segundo factor, 401/403/2xx de `requireRole`, `TWO_FACTOR_REQUIRED`, `PASSWORD_CHANGE_REQUIRED`, bloqueado sin login, `/api/auth/admin/*` inaccesible); verificación manual del worker en :5315 (seed-admin, login real con la clave de prueba de Turnstile, cambio de contraseña y logout). Suite integrada 131/56/77; `db:generate` sin cambios; migraciones 0000–0002 desde cero. Revisión 1: cambios (H1 confirmado); re-revisión: aprobado.
- Limpieza: terminal `f001-t05-rev` cerrada; worktree `001-T05` retirado (rama conservada).
- Desbloqueo: T08 T09 T10 T12 T13 T14 T15 → `lista`.

### 2026-11-28 11:25 CST (America/Mexico_City) — T05 cambios entregados → re-revisión
- `f001-t05-impl` (t2q): H1 corregido en `9bc0a8c` + `96330b5` (checkpoint). Verificación propia: diff `19ad41e..HEAD` = `auth/handler.ts`, `test/auth/auth.test.ts`, `docs/api/auth.md` y checkpoint; auth 23/23, server 67/67, lint y typecheck → exit 0.
- Re-revisión acotada a H1 con un Codex distinto (`f001-t05-rev`).

### 2026-11-28 11:20 CST (America/Mexico_City) — revisión T05: cambios
- `f001-t05-rev` (t2p) → **cambios** (informe guardado como `checkpoints/T05-review-r1.md`). Cuota Codex: **"5h limit: 30% left"**.
- H1 (bloqueante) **confirmado** leyendo `packages/server/src/auth/handler.ts`: `attempt` solo se calcula para `POST /sign-in/email`; el hook `after` de `better-auth.ts` solo registra éxitos → los fallos de `two-factor/verify-totp` y `verify-backup-code` no dejan `login_failed` (el reviewer lo reprodujo por HTTP en :5316). Incumple ADR-0024 y constitución I.4.
- Acción: T05 → `cambios`; implementer nuevo `f001-t05-impl` en la misma rama con `dispatch/T05-implementer-cambios.md`.

### 2026-11-28 11:13 CST (America/Mexico_City) — resultado T05 implementer → revisión
- Informe "hecho" de `f001-t05-impl` (t2k); después su terminal salió con señal 1 (`hc` lo notificó; sin trabajo pendiente: árbol limpio, HEAD `19ad41e`). Terminal retirada.
- Verificación propia: commits `a1d1d26`, `49d9659`, `44a3c3f`, `19ad41e`; diff `35b6795..HEAD` = 17 archivos dentro del alcance con sus tres ampliaciones; `pnpm install --frozen-lockfile && pnpm --filter @fo/server test -- auth` (18) `&& pnpm lint && pnpm typecheck && pnpm test` (131/56/62) → exit 0; `db:generate` sin cambios; `apps/web/.dev.vars` existe y está ignorado; ningún `.dev.vars` en commits. Orden en `app.ts`: sesión → `/api/auth/*` → `/api/admin/*` con `requireRole('editor')` + gates.

### 2026-11-28 11:11 CST (America/Mexico_City) — T06 integrada (`hecha`)
- Revisión: `f001-t06-rev` → aprobado (informe en `checkpoints/T06-review.md`).
- Integración: cherry-pick → `6445733 143f510 `, sin conflictos.
- Suite integrada en la raíz: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → exit 0; `scripts/sdd/check.sh` → OK (packages/shared test: Tests 131 passed (131);packages/db test: Tests 56 passed (56);packages/server test: Tests 54 passed (54);).
- Evidencia: CA-8: `packages/server/test/public/reader.test.ts` (10 pruebas con fixtures de borradores y archivados: solo publicado, redirect por slug anterior, páginas de 12 por categoría, home destacada + 6, álbumes con fotos ordenadas, redes visibles en orden, sitemap y RSS); suite integrada en verde.
- Limpieza: terminal `f001-t06-rev` cerrada; worktree `001-T06` retirado (rama conservada).

### 2026-11-28 11:09 CST (America/Mexico_City) — T05 pide ampliar alcance (metadatos Drizzle)
- `f001-t05-impl` (t2k): suite 62/62, DB 56/56, lint/typecheck y prueba manual (seed-admin, login, cambio de contraseña, logout en :5315) en verde. Commit `a1d1d26` con la migración `0002` de segundo factor; `meta/_journal.json` y el snapshot no la conocen → un `db:generate` futuro duplicaría columnas (rompe CA-2).
- Decisión: ampliar a `packages/db/migrations/meta/{_journal.json,0002_snapshot.json}` generados con drizzle-kit (opción 1: ninguna tarea activa toca `packages/db`). Condición: `pnpm db:generate` sin cambios y `db:migrate:local` desde cero en verde.

### 2026-11-28 11:07 CST (America/Mexico_City) — resultado T06 implementer → revisión
- Informe "hecho" de `f001-t06-impl` (t2m). Cuota Codex en su barra: **"5h limit: 49% left"**.
- Verificación propia: commits `5700f3a`, `e67a1b7`; diff `35b6795..HEAD` = 16 archivos en el alcance; `pnpm --filter @fo/server test -- public` (10) `&& pnpm --filter @fo/server test` (54) `&& pnpm lint && pnpm typecheck` → exit 0; los `public-repository` solo importan `@fo/db`, `drizzle-orm` y `env`.

### 2026-11-28 11:06 CST (America/Mexico_City) — T05 pide ampliar alcance
- `f001-t05-impl` (t2k): auth 17/17, lint y typecheck en verde; la suite de server da 60/61 porque `test/core/app-type.test.ts:38` (de T04) llama a `/api/admin/users/:id` sin sesión y espera 200, y la barrera global de T05 responde 401 (comportamiento correcto, CA-7).
- Decisión: ampliar el alcance de T05 con ese archivo (opción 1: ninguna tarea activa lo toca; T06 no). Debe usar `asEditor` y conservar la comprobación de tipos y el 200. Encargo y tarjeta actualizados.

### 2026-11-28 10:57 CST (America/Mexico_City) — despacho tanda 3 (T05, T06)
- Worktrees desde `35b6795` verificados (rama, HEAD = punta, status vacío, tasks.md): `001-T05` (`feat/001-t05-auth`), `001-T06` (`feat/001-t06-public-read`).
- Archivos disjuntos: T05 `src/auth/**`, `app.ts`, `scripts/seed-admin.ts`, `test/{helpers/auth.ts,auth/**}`, `docs/api/auth.md` (+ `packages/db` solo con migración 0002 si Better Auth la exige) / T06 `modules/*/public-*.ts`, `src/public/**`, `schemas/public.ts`, `test/public/**`, `docs/api/public.md`.
- Ampliación de T05 (opción 1, ninguna tarea activa los toca): `packages/server/{wrangler.test.jsonc,vitest.config.ts}` y `test/env.d.ts` solo para bindings de prueba de auth. Puerto dev de T05: 5315.
- Encargos: `dispatch/T05-implementer.md`, `dispatch/T06-implementer.md`.

### 2026-11-28 10:57 CST (America/Mexico_City) — T04 integrada (`hecha`)
- Revisión: `f001-t04-rev` → aprobado (informe en `checkpoints/T04-review.md`).
- Integración: cherry-pick → `b711680`, `ab86521`, `f39908f`, `1fa0e84`, `f001f1d`, sin conflictos.
- Suite integrada en la raíz: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → exit 0; `scripts/sdd/check.sh` → OK (packages/shared test: Tests 131 passed (131);packages/db test: Tests 56 passed (56);packages/server test: Tests 44 passed (44);).
- Evidencia: CA-5: `packages/server/test/core/**` (16 pruebas: cabeceras en éxito/400/404/500, `VALIDATION_ERROR` con details, 500 sin traza, log JSON sin cookie/authorization incl. mensajes multilínea, `audit.record`, `getMediaByIds`); suite integrada 131 shared + 56 db + 44 server; en `vite dev` :5310 `GET /api/nada` → 404 envelope con `x-request-id`, `private, no-store`, `nosniff`. Revisión 1: cambios (R1 confirmado; R2 descartado, ver checkpoint); re-revisión: aprobado.
- Limpieza: terminal `f001-t04-rev` cerrada; worktree `001-T04` retirado (rama conservada).
- Desbloqueo: T05 T06 → `lista`.

### 2026-11-28 10:53 CST (America/Mexico_City) — T04 cambios entregados → re-revisión
- `f001-t04-impl` (t2h): R1 corregido en `7dfe96d` (sin `Error.stack`; regresión con `cookie`/`authorization`) + `34d5eab` (checkpoint). Verificación propia: diff `b250954..HEAD` = `logger.ts`, `test/core/http.test.ts` y checkpoint; `pnpm --filter @fo/server test -- core` (16) `&& pnpm lint && pnpm typecheck` → exit 0.
- Re-revisión acotada a R1 con un Codex distinto (`f001-t04-rev`, encargo `dispatch/T04-reviewer.md` regenerado).

### 2026-11-28 10:50 CST (America/Mexico_City) — revisión T04: cambios
- `f001-t04-rev` (t2g) → **cambios** (informe guardado como `checkpoints/T04-review-r1.md`).
- R1 (bloqueante) **confirmado** por el coordinador: `logger.ts:11` filtra `Error.stack` por prefijo; `node -e` con `new Error("detalle\n    at cookie=SECRETO123")` → el filtro conserva `"    at cookie=SECRETO123"`. Viola CA-5 / III.3 / ADR-0027.
- R2 (menor) **descartado por ahora**: es cierto que `app-type.test.ts` usa un router local, pero los routers de módulo están vacíos y T16 (`permissions-matrix`, `contracts`) recorrerá todas las rutas del `AppType` real.
- Acción: T04 → `cambios`; nuevo implementer `f001-t04-impl` en la misma rama con `dispatch/T04-implementer-cambios.md` (quitar la traza del log + regresión).

### 2026-11-28 10:44 CST (America/Mexico_City) — resultado T04 implementer → revisión
- Informe "hecho" de `f001-t04-impl` (t2d). Verificación propia: commits `eddc5cc`, `0bad2c6` (MEDIA_BASE_URL + tipos), `b250954`; diff `5b64a7c..HEAD` = 33 archivos dentro del alcance ampliado (en `apps/web` solo `MEDIA_BASE_URL` y tipos). `pnpm install --frozen-lockfile && pnpm --filter @fo/server test -- core` (14) `&& pnpm lint && pnpm typecheck && pnpm test && pnpm build` → exit 0.
- Nota: el worktree de T04 no tiene T03 (base anterior); la suite conjunta se valida al integrar.

### 2026-11-28 10:41 CST (America/Mexico_City) — aviso de T04: `MEDIA_BASE_URL`
- `f001-t04-impl` (t2d) informa avance (core 14/14, server 17/17) y un defecto fuera de su alcance: `apps/web/wrangler.jsonc` define `MEDIA_BASE_URL` con `/media` (líneas 31, 54, 77) y `mediaUrl(key, base)` (T02) recibe la clave completa `media/AAAA/MM/…` → `/media/media/…`.
- Verificado: `packages/shared/src/media.ts` documenta "baseUrl is the serving root; key is the complete R2 key"; `GET /media/*` sirve la clave completa; ADR-0005 (`mediaUrl(key)`) y PROYECTO §19 (R2 en `media.<dominio>`) son coherentes con la raíz. **Confirmado.**
- Decisión: ampliar el alcance de T04 (plan §Propiedad de archivos, opción 1: ninguna tarea activa toca `apps/web`) con `apps/web/wrangler.jsonc` (solo ese valor) y `apps/web/src/worker-configuration.d.ts`. Tarjeta y encargo actualizados.

### 2026-11-28 10:41 CST (America/Mexico_City) — T03 integrada (`hecha`)
- Revisión: `f001-t03-rev` → aprobado (informe en `checkpoints/T03-review.md`).
- Integración: cherry-pick → `6c88b42`, `3e0649b`, `16ae12b`, sin conflictos.
- Suite integrada en la raíz: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → exit 0; `scripts/sdd/check.sh` → OK (packages/shared test: Tests 131 passed (131);packages/db test: Tests 56 passed (56);packages/server test: Tests 28 passed (28);).
- Evidencia: CA-4: `packages/shared/test/content.test.ts` (lista cerrada, enlaces, embeds de 5 plataformas válidos/ inválidos, mensaje exacto) y `packages/server/test/content/render.test.ts` (escape de `<script>`, fachada sin `<script>`/`<iframe>`); suite integrada 131 shared + 28 server.
- Limpieza: terminal `f001-t03-rev` cerrada; worktree `001-T03` retirado (rama conservada).

### 2026-11-28 10:37 CST (America/Mexico_City) — resultado T03 implementer → revisión
- Informe "hecho" de `f001-t03-impl` (t2b). Verificación propia: commits `2df6051`, `f988a8f`, `2a86529`; diff `0cce45f..HEAD` = 8 archivos en el alcance; `pnpm --filter @fo/shared test` (131) `&& pnpm --filter @fo/server test -- content` (25) `&& pnpm lint && pnpm typecheck` → exit 0; sin `<script>`/`<iframe>` en `packages/server/src/content/`.

### 2026-11-28 10:35 CST (America/Mexico_City) — T17 integrada (`hecha`)
- Revisión: `f001-t17-rev` → aprobado (informe en `checkpoints/T17-review.md`).
- Integración: cherry-pick → `47d3f51`, `74d1025`, sin conflictos.
- Suite integrada en la raíz: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → exit 0; `scripts/sdd/check.sh` → OK (packages/shared test: Tests 53 passed (53);packages/db test: Tests 56 passed (56);packages/server test: Tests 3 passed (3);).
- Evidencia: `pnpm audit --prod --audit-level high` → exit 0 en la raíz (10:35 CST; queda 1 moderada de esbuild vía drizzle-kit, no bloqueante); CA-1 sigue en verde: suite completa, `vite dev` :5310 → `/api/health` 200 a través de `hooks.server.ts` (SvelteKit 3.4.1 / adapter 9.0.1). Migración desde cero con la config nueva → 0000 y 0001 ✅, repetida sin cambios. Nota en ADR-0002 y MEMORY.md.
- Limpieza: terminal `f001-t17-rev` cerrada; worktree `001-T17` retirado (rama conservada).

### 2026-11-28 10:32 CST (America/Mexico_City) — despacho T04
- Worktree `001-T04` desde `5b64a7c` (verificado: rama `feat/001-t04-core`, HEAD = punta, status vacío, tasks.md presente). Encargo `dispatch/T04-implementer.md`. Sin servidor dev.
- Alcance ampliado (plan §Propiedad de archivos, opción 1, ninguna tarea activa los toca): `packages/server/{vitest.config.ts,wrangler.test.jsonc,src/index.ts}` y `test/env.d.ts`, necesarios para el setup de migraciones (commit `5b64a7c` en la tarjeta).
- Cruce con T03 (en curso): T03 solo añade `packages/server/src/content/**` y `test/content/**`; T04 no los toca. Cruce con T17 (en revisión): T04 conserva la firma `createApp().fetch(request, env, ctx)` que usa `hooks.server.ts`.

### 2026-11-28 10:31 CST (America/Mexico_City) — T01 integrada (`hecha`)
- Revisión: `f001-t01-rev` → aprobado (informe en `checkpoints/T01-review.md`).
- Integración: cherry-pick → `35aeb45`, `499d5f9`, sin conflictos.
- Suite integrada en la raíz: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → exit 0; `scripts/sdd/check.sh` → OK (packages/shared test: Tests 53 passed (53);packages/db test: Tests 56 passed (56);packages/server test: Tests 3 passed (3);).
- Evidencia: CA-2: `packages/db/test/schema.test.ts` (56 pruebas: tablas, CHECK, FKs, datos fijos); en la raíz `rm -rf apps/web/.wrangler && pnpm db:migrate:local` → 0000 y 0001 ✅, repetido → 'No migrations to apply'; `pnpm db:generate` → 'No schema changes'. Nota aceptada: `NOT NULL` explícito en PK simples de `database.sql` (reproducido por el reviewer).
- Limpieza: terminal `f001-t01-rev` cerrada; worktree `001-T01` retirado (rama conservada).
- Desbloqueo: T04 → `lista`.

### 2026-11-28 10:30 CST (America/Mexico_City) — resultado T17 implementer → revisión
- Informe "hecho" de `f001-t17-impl` (t27). Cuota Codex en su barra: **"⚠ 5h limit: 34% left · resets at 2:56 PM"**.
- Verificación propia: commits `017011f`, `9c4be54`; diff `6334b4a..HEAD` = README, `apps/web/{package.json,app.d.ts,hooks.server.ts,tsconfig.json,wrangler.jsonc}`, lockfile y checkpoint (alcance OK). Kit 2.70.4 → 3.4.1 y adapter-cloudflare 7.2.10 → 9.0.1. Suite completa → exit 0; `pnpm audit --prod --audit-level high` → exit 0 (queda 1 moderada: esbuild vía drizzle-kit); `vite dev` :5317 → `/api/health` 200 `{"status":"ok"}`; puerto cerrado.
- Cambio de mecanismo: el adaptador ≥ 8 eliminó `platform`; el hook usa `env` y `waitUntil` de `cloudflare:workers` (guía oficial de migración a Kit 3) y crea el `ctx` en cada petición. Respeta el fondo de ADR-0002 (bindings y contexto por petición); al integrar se anota en ADR-0002 y MEMORY.

### 2026-11-28 10:28 CST (America/Mexico_City) — despacho T03
- Worktree `001-T03` desde `0cce45f` (verificado: rama `feat/001-t03-content`, HEAD = punta, status vacío, tasks.md presente). Encargo `dispatch/T03-implementer.md`. Sin servidor dev.
- Archivos disjuntos con T17 (`apps/web`, lockfile) y con T01 (en revisión, `packages/db`).

### 2026-11-28 10:27 CST (America/Mexico_City) — T02 integrada (`hecha`)
- Revisión: `f001-t02-rev` → aprobado (informe en `checkpoints/T02-review.md`).
- Integración: cherry-pick → `0de848d`, `322d786`, sin conflictos.
- Suite integrada en la raíz: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → exit 0; `scripts/sdd/check.sh` → OK (packages/shared test: Tests 53 passed (53);packages/server test: Tests 3 passed (3);).
- Evidencia: CA-3: `packages/shared/test/contracts.test.ts` (53 pruebas: envelope y catálogo con HTTP, paginación, enums vs copia literal de los `CHECK`, `slugify` 'Asamblea en Tabasco' → `asamblea-en-tabasco`, UUID v7, `mediaUrl`, DTOs); `docs/api/README.md`.
- Limpieza: terminal `f001-t02-rev` cerrada; worktree `001-T02` retirado (rama conservada).
- Desbloqueo: T03 → `lista`.

### 2026-11-28 10:26 CST (America/Mexico_City) — resultado T01 implementer → revisión
- Informe "hecho" de `f001-t01-impl` (t23). Verificación propia en el worktree: commits `3ad67b6`, `db374cc`; diff `f626b8b..HEAD` = 23 archivos en `packages/db/**` (sin `package.json`), `database.sql` y checkpoint → alcance OK. `pnpm --filter @fo/db test` → 56/56; `pnpm db:generate` → "No schema changes", `git status packages/db` vacío; `rm -rf apps/web/.wrangler && pnpm db:migrate:local` → 0000 y 0001 ✅; repetido → "No migrations to apply"; `pnpm db:seed` OK; lint y typecheck OK.
- Nota: `database.sql` además de S-7 añade `NOT NULL` explícito en las PK simples (para igualar a Drizzle). Se pide al reviewer valorarlo.

### 2026-11-28 10:25 CST (America/Mexico_City) — T07 integrada (`hecha`)
- Integración: `git cherry-pick f626b8b..feat/001-t07-ci` → `3fa1985`, `58ce9d9` sin conflictos. Revisión guardada en `checkpoints/T07-review.md`.
- Suite integrada en la raíz: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → exit 0; `scripts/sdd/check.sh` → OK; YAML válido. `pnpm audit --prod --audit-level high` → exit 1 (falla conocida, asignada a T17).
- Evidencia CA-9: `.github/workflows/ci.yml` (PR y push a main; `contents: read`; sin secretos ni despliegue; install congelado, lint, typecheck, test, build y audit) + los mismos comandos en local.
- Limpieza: terminales `f001-t07-impl` y `f001-t07-rev` cerradas; worktree `001-T07` retirado (rama conservada).

### 2026-11-28 10:24 CST (America/Mexico_City) — resultado T02 implementer → revisión; T07 aprobada → integrando
- T02: informe "hecho" de `f001-t02-impl` (t24). Verificación propia: commits `975272c`, `d4e4141`; diff `f626b8b..HEAD` = 12 archivos, todos en el alcance; `pnpm --filter @fo/shared test` (53 pruebas) `&& pnpm typecheck && pnpm lint` → exit 0. Se detiene el implementer y se lanza `f001-t02-rev`.
- T07: `f001-t07-rev` (t26) → **aprobado**, sin hallazgos (la auditoría fallida queda asignada a T17). Pasa a integración.

### 2026-11-28 10:22 CST (America/Mexico_City) — despacho T17 (registro tardío)
- Worktree `001-T17` desde `6334b4a` (verificado: rama `feat/001-t17-sveltekit-audit`, HEAD = punta, status vacío, tarjeta T17 presente). Encargo `dispatch/T17-implementer.md`; puerto dev 5317. Terminal `f001-t17-impl` (t27).
- Incidencia del coordinador: el script que actualizaba este checkpoint falló antes del lanzamiento; el commit `a243ae2` solo llevó el tablero. Se registra aquí justo después del lanzamiento. Sin impacto en el worker.
- Reviewer `f001-t07-rev` (t26) lanzado para T07 (encargo `dispatch/T07-reviewer.md`).

### 2026-11-28 10:21 CST (America/Mexico_City) — resultado T07 implementer; nueva tarea T17
- Informe de `f001-t07-impl` (t25, sesión Codex `01a222f2-29b4-7341-80ea-c43d3129484e`): "bloqueado" por `pnpm audit --prod --audit-level high` → 1 alta GHSA-3r8g-jcqq-3p5j en `@sveltejs/kit` 2.70.4 (vía `@fo/server > better-auth`, peer opcional). Commits `287cba8` (workflow) y `63bc23d` (checkpoint).
- Verificación propia: diff `f626b8b..HEAD` = `.github/workflows/ci.yml` + checkpoint (alcance OK); YAML válido; disparadores, permisos, pasos y `concurrency` correctos; sin `Co-authored-by`. El worker reporta install/lint/typecheck/test/build en verde (10:18–10:19 CST).
- Investigación (registro npm): la rama 2.x termina en 2.70.4 sin parche; GHSA-3r8g (alta) y otro moderado se corrigen en ≥ 3.1.1, y dos avisos bajos de kit solo en 3.x; `latest` = 3.4.1. El runtime de kit va en el Worker desde `apps/web`, así que quitar el peer de better-auth solo ocultaría el aviso.
- Decisión: CA-9 exige que el workflow *ejecute* la auditoría, y lo hace → T07 sigue a revisión. La vulnerabilidad pasa a la nueva **T17** (`fix` de dependencias: kit ≥ 3.1.1 manteniendo env/ctx por petición, ADR-0002). Es la única tarea que toca el lockfile (plan §Propiedad de archivos). T16 depende ahora también de T17.
- Cuota Codex: no visible en la barra.

### 2026-11-28 10:17 CST (America/Mexico_City) — despacho tanda 1 (T01, T02, T07)
- Worktrees creados desde `f626b8b` y verificados (rama, HEAD = punta, status vacío, tasks.md presente): `001-T01` (`feat/001-t01-db-schema`), `001-T02` (`feat/001-t02-contracts`), `001-T07` (`feat/001-t07-ci`).
- Archivos disjuntos: `packages/db/**`+`database.sql` / `packages/shared/src/{errors,…}.ts`+`packages/shared/test/**`+`docs/api/README.md` / `.github/workflows/ci.yml`. 3 implementers (tope).
- Encargos: `dispatch/T01-implementer.md`, `dispatch/T02-implementer.md`, `dispatch/T07-implementer.md`. Sin servidores dev.

### 2026-11-28 10:17 CST (America/Mexico_City) — T00 integrada (`hecha`)
- Revisión: `f001-t00-rev` (t22) → **aprobado**, sin hallazgos (informe guardado en `checkpoints/T00-review.md`). Observaciones sin acción: `@cloudflare/vitest-pool-workers` y `@better-auth/cli` deprecados pero exigidos por P-1 y funcionando.
- Integración: `git cherry-pick bc82fc3..feat/001-t00-foundation` → `1656237`, `13d4b53`, `62e05ad` sin conflictos.
- Suite integrada en la raíz: `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → exit 0 (10:15 CST; 3 pruebas de server). `scripts/sdd/check.sh` → OK. `vite dev` :5310 + `curl /api/health` → 200 `{"status":"ok"}` (10:16 CST); servidor detenido.
- Evidencia CA-1: suite anterior + `packages/server/test/health.test.ts` (3 pruebas) + curl por `hooks.server.ts`; el reviewer la repitió desde `git archive` limpio (10:12 CST).
- Limpieza: terminales `f001-t00-impl` y `f001-t00-rev` cerradas; worktree `001-T00` retirado (rama conservada).
- Desbloqueo: T01, T02, T07 → `lista`.

### 2026-11-28 10:11 CST (America/Mexico_City) — resultado T00 implementer → revisión
- Informe de `f001-t00-impl` (t21, sesión Codex `01a222de-d3a6-74e0-8830-d6b8ad536d3a`): "bloqueado" solo por `scripts/sdd/check.sh`, que recorría `node_modules` (falsos positivos de la búsqueda de la herramienta retirada).
- Decisión: es infraestructura SDD del coordinador, no tarea del tablero → corregido en `feat/001-api-mvp` @ `d037c82` (`git grep --untracked`, respeta `.gitignore`). Probado: OK en la raíz y en el worktree de T00 con dependencias instaladas.
- Verificación propia en el worktree: commits `a6c25d4`, `2a5776c`, `e47bbdc`; `diff --stat bc82fc3..HEAD` = 42 archivos, todos dentro del alcance de la tarjeta; `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → exit 0 (10:09 CST); check.sh corregido → OK. Health en `pnpm dev` :5310 = HTTP 200 según el checkpoint del worker.
- Notas del worker a tener en cuenta: SvelteKit 2.70.4 + adapter-cloudflare 7.2.10 (las versiones mayores ya no dan `platform.env/ctx`); `compatibility_date` 2026-08-22 (tope del workerd del pool 0.23.0); `@better-auth/cli` 1.4.21 deprecado frente a better-auth 1.7.28 (T05 debe comparar con la versión runtime).
- Cuota Codex: no visible en la barra.
- Siguiente: `hc kill/rm f001-t00-impl`; despachar reviewer `f001-t00-rev` (encargo `dispatch/T00-reviewer.md`). T00 → `en-revision`.

### 2026-11-28 09:58 CST (America/Mexico_City) — despacho T00
- Tarea/rol: T00 implementer · terminal `f001-t00-impl` · worktree `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T00` · rama `feat/001-t00-foundation` · base `bc82fc3`.
- Verificado antes de lanzar: rama correcta, HEAD = punta de `feat/001-api-mvp` (`bc82fc3`), `status` vacío, `specs/001-api-mvp/tasks.md` presente.
- Preparación: `hc` 0.1.22 y `hc run/wait/send/read/get/keys/kill/rm --help` coinciden con `docs/sdd-workflow.md` §5 (sin cambios). `codex-cli` 0.169.0. Sandbox de Codex del usuario: acceso completo (no se cambia).
- Encargo: `specs/001-api-mvp/dispatch/T00-implementer.md` (puerto dev 5310).

### 2026-11-26 23:45 CST (America/Mexico_City) — supuestos confirmados
- Tarea/rol: coordinador. El usuario confirmó ADR-0015, 0017, 0019, 0022 y 0025 → `aceptada` (solo cambian Estado y Decidida por, ADR-0001).
- Evidencia: índice `docs/adr/README.md` actualizado; `PROYECTO.md` §10.1 (endpoints de usuarios, bloqueo de `/api/auth/admin/*`) y §10.2 (excepción de errores de `/api/auth/*`) alineados con ADR-0015 y ADR-0017; spec S-2 y S-9 y plan marcados como confirmados.
- Decisión: siguen como supuesto los detalles S-5, S-6, S-7, S-8, S-10 y S-11 dentro de ADR aceptados (no se confirmaron en este paso). Sin impacto en tareas: ninguna despachada.

### 2026-11-26 23:31 CST (America/Mexico_City) — ADR del proyecto
- Tarea/rol: coordinador, a petición del usuario ("genera todos los ADR para este proyecto").
- Evidencia: `docs/adr/` con ADR-0001…0031, `README.md` (índice, trazabilidad con `PROYECTO.md` §17 y con S-1…S-12) y `_plantilla.md`. Enlaces y referencias cruzadas verificados (sin rotos).
- Decisión: los ADR pasan a ser del coordinador; se retiran del alcance de T02 (aún no despachada, sin worktrees). T06 suma la interfaz `ReadCache` (ADR-0009). `AGENTS.md` y la referencia del reviewer incluyen los ADR. Supuestos pendientes de confirmar por el usuario: ADR-0015, 0017, 0019, 0022, 0025 y los detalles S-5, S-6, S-7, S-8, S-10, S-11.

### 2026-11-26 23:17 CST (America/Mexico_City) — spec, plan y tareas
- Tarea/rol: coordinador (sin worker).
- Evidencia: `spec.md` (R-00…R-13, CA-1…CA-18, supuestos S-1…S-12, contrato HTTP y de lectura pública), `plan.md` (diseño, propiedad de archivos, decisiones P-1…P-10) y `tasks.md` (T00–T16, tandas, camino crítico). Estado del repo verificado: sin código de aplicación; `scripts/sdd/check.sh` OK; Node 26.2.0, pnpm 11.4.0, hc 0.1.22, codex-cli 0.169.0; sin wrangler global.
- Commit base: `2bd6bf8` (`docs(001): spec, plan y tareas de la API del MVP`).
- Decisión: el plan lo escribe el coordinador por petición explícita del usuario (backlog completo en una sesión), sin despachar planner; revisado contra la constitución. Ninguna tarea queda bloqueada por decisiones abiertas; el despliegue queda fuera (falta la cuenta de Cloudflare).
