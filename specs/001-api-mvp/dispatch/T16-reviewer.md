# Encargo T16 — reviewer

- Feature: 001-api-mvp
- ID: T16
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `c3e25db970dfa0bdfb1c6883149a0a9b08e2d5ae`
- Rama: `feat/001-t16-hardening`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T16`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T16**), `docs/constitution.md`, `docs/adr/README.md` y los ADR que apliquen, encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T16-implementer.md`, checkpoint del implementer `specs/001-api-mvp/checkpoints/T16.md`
- Alcance de edición (únicos archivos permitidos):
  - `specs/001-api-mvp/checkpoints/T16-review.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && pnpm --filter @fo/server test -- hardening` → verde salvo las 4 de auth de D1
  - `pnpm lint && pnpm typecheck` → verde
  - `node scripts/api-smoke.mjs --help` o lectura del script; opcional: ejecutarlo contra `vite dev` en el puerto **5319** con un `.dev.vars` local ignorado
- Checkpoint: `specs/001-api-mvp/checkpoints/T16-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t1y`

## Tarea

Revisa el diff `c3e25db..HEAD` de `feat/001-t16-hardening` contra la tarjeta T16, **CA-18**. **Ojo:** las 4 pruebas rojas de auditoría de auth (defecto D1) son esperadas; el coordinador abrió T18 para corregirlas. No las cuentes como hallazgo de T16; sí revisa que la prueba sea correcta, el plan
y la constitución. No edites código ni hagas commits. Si ya hay `pnpm install` hecho, corre igualmente
`pnpm install --frozen-lockfile` al empezar.

Comprueba en particular:
1. `permissions-matrix.test.ts`: cubre **todas** las rutas montadas (falla si aparece una ruta nueva no listada); estados esperados correctos según la spec (`—`/`E+`/`A`), más admin sin 2FA; no hay rutas omitidas ni expectativas laxas (p. ej. aceptar 401 o 403 indistintamente).
2. `logs.test.ts`: los secretos conocidos (contraseña, cookie, token, TOTP) se buscan en **todas** las líneas de log de los flujos sensibles.
3. `audit-coverage.test.ts`: cada mutación admin y de cuenta exige su fila con acción y entidad; los contratos para auth son razonables.
4. `contracts.test.ts`: rutas ↔ `docs/api/*.md` y códigos de error ↔ catálogo; sin excepciones que lo vacíen.
5. `scripts/api-smoke.mjs`: solo `node:`; TOTP RFC 6238 correcto; no imprime credenciales ni cookies; sale ≠ 0 al primer fallo; recorre login → 2FA → notas → medios → álbum → redes → ajustes → bitácora.
6. README sección *API: levantar y verificar* reproducible desde un clon limpio.
7. Reporte en `checkpoints/T16.md`: migración dos veces, `pnpm audit --prod`, defectos D1–D4 con reproducción.
8. Alcance: solo `test/hardening/**`, `scripts/api-smoke.mjs`, `README.md` (sección API) y el checkpoint.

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
- Sin subagentes, sin push, sin commits, sin editar nada salvo tu checkpoint. Solo si ejecutas el smoke: `vite dev` en el puerto 5319 y detenlo después. Deja `git status` limpio salvo tu checkpoint.
- Al terminar: `hc send t1y "T16 reviewer <veredicto>: specs/001-api-mvp/checkpoints/T16-review.md"`.
