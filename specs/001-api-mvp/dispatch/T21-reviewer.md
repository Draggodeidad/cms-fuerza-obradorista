# Encargo T21 — reviewer

- Feature: 001-api-mvp
- ID: T21
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `1071609`
- Rama: `feat/001-t21-rerender`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T21`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T21**), `docs/constitution.md`, `docs/adr/README.md` y los ADR que apliquen, encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T21-implementer.md`, checkpoint del implementer `specs/001-api-mvp/checkpoints/T21.md`
- Alcance de edición (únicos archivos permitidos):
  - `specs/001-api-mvp/checkpoints/T21-review.md`
- Pruebas esperadas:
  - `pnpm --filter @fo/server test -- rerender` → verde
  - `pnpm --filter @fo/server test -- media` y `-- hardening` → verde
  - `pnpm --filter @fo/shared test` → verde
  - `pnpm lint && pnpm typecheck && pnpm test && pnpm build` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T21-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t1y`

## Tarea

Revisa el diff `1071609..HEAD` de `feat/001-t21-rerender` contra la tarjeta T21, CA-20 y S-14, el plan
y la constitución. No edites código ni hagas commits. Si ya hay `pnpm install` hecho, corre igualmente
`pnpm install --frozen-lockfile` al empezar.

Comprueba en particular:
1. **Alcance y arquitectura:** solo los archivos de la tarjeta T21; `media` no importa `posts` ni `settings`; sin cambios en `content/render.ts`, `public-*` ni `app.ts`; sin re-render en lecturas ni en segundo plano.
2. **`staleContentForMedia`:** búsqueda parametrizada del ID completo (`"mediaId":"<uuid>"`, ADR-0022), solo notas publicadas y about/privacy; sin portadas/álbumes/hero/OG; una entrada por documento y orden estable. ¿Un UUID que sea prefijo de otro puede dar un falso positivo? ¿Puede el valor romper la consulta (inyección/`LIKE`)?
3. **PATCH de medios:** `staleContent` siempre presente; solo se llena si el alt cambió de verdad respecto al valor que la escritura reemplazó (CAS interno de T20d); crédito solo / alt idéntico / sin usos → `[]`; consulta después del batch.
4. **`rerenderPosts`:** Zod estricto (1–50, UUID, sin duplicados); ausentes/no publicadas → `skipped` sin escribir ni auditar; render con el servicio de medios y el render existente (sin HTML del cliente); UPDATE solo de HTML, `updatedBy`, `updatedAt` monótono, con guarda ID+versión+publicada; un batch por nota con `auditInsert onlyIfChanged` y `metadata.change = "content_rerendered"`; reintento único tras carrera y luego 409, sin auditoría del perdedor; respuesta en orden de entrada. Comprueba que JSON, slug, `publishedAt` y estado no cambian.
5. **`rerenderSettings`:** `{}` estricto; admin; CAS; batch auditado `entityId: "1"`; 409 sin auditoría; 404 sin fila; devuelve `SiteSettingsDetail`.
6. **Permisos (S-13):** posts 401/200 editor/200 admin; settings 401/403 editor/200 admin; admin sin 2FA 403 en ambos; filas en la matriz y en el inventario de rutas; `AppType` infiere ambas.
7. **CA-19 en lo nuevo:** rollback por trigger (500, snapshot D1 igual, sin evento) para ambos endpoints, contado por el inventario de `audit-coverage.test.ts`.
8. **H1 de T20f:** `rollbackCases` rechaza casos bajo `describe.skip`/`.only`/`.todo`/`skipIf`/`runIf`; haz una prueba negativa temporal (cambia un `describe` por `describe.skip` en `test/audit-atomic/posts.test.ts`, corre `-- hardening`, debe fallar; revierte y deja el árbol limpio).
9. **Mensaje de `EDIT_CONFLICT`** con el texto exacto y prueba de que una nota/ajustes abiertos antes del re-render rechazan el guardado con versión vieja.
10. **Documentación** `docs/api/**` coherente con el código (atomicidad por nota, `skipped`, permisos).

Revisión general obligatoria: alcance (solo archivos de la tarjeta + su checkpoint); capas
`routes → service → repository → db` y ningún módulo importa el repository de otro; Zod en toda
entrada; `requireRole` en cada `/api/admin/*` y prueba de permisos sin sesión / editor / admin
cuando la tarea crea endpoints; TypeScript estricto sin `any`; secretos fuera de código, logs,
checkpoints y commits; Conventional Commits con identidad del usuario y sin `Co-authored-by`.

Cada hallazgo con severidad (`bloqueante` | `menor` | `nota`), archivo:línea, qué falla, cómo
reproducirlo y corrección sugerida. Sin hallazgos inventados; si no puedes verificar algo, dilo.
Veredicto: `aprobado` | `cambios`.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar y al terminar.
- Sin subagentes, sin push, sin commits, sin editar nada salvo tu checkpoint. No levantes servidores dev. Deja `git status` limpio salvo tu checkpoint.
- Al terminar: `hc send t1y "T21 reviewer <veredicto>: specs/001-api-mvp/checkpoints/T21-review.md"`.
