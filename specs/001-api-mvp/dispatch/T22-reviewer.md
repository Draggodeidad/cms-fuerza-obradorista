# Encargo T22 — reviewer

- Feature: 001-api-mvp
- ID: T22
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `1067fcc41ebb1ece154b6661848e1fbe4ba8c5b5`
- Rama: `feat/001-t22-auth-allowlist`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T22`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T22**), `docs/constitution.md`, `docs/adr/README.md` y los ADR que apliquen, encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T22-implementer.md`, checkpoint del implementer `specs/001-api-mvp/checkpoints/T22.md`
- Alcance de edición (únicos archivos permitidos):
  - `specs/001-api-mvp/checkpoints/T22-review.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && pnpm --filter @fo/server test -- auth && pnpm --filter @fo/server test && pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T22-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t1y`

## Tarea

Revisa el diff `1067fcc..HEAD` de `feat/001-t22-auth-allowlist` contra la tarjeta T22, la tarjeta **T22** y la decisión S-13 (`MEMORY.md`); CA-7, CA-18, el plan
y la constitución. No edites código ni hagas commits. Si ya hay `pnpm install` hecho, corre igualmente
`pnpm install --frozen-lockfile` al empezar.

Comprueba en particular:
1. La lista blanca es **exactamente** la de S-13 (9 pares método + ruta); se aplica antes de llamar a Better Auth; todo lo demás → 404 sin auditoría.
2. Normalización: prueba tú mismo variantes (`/API/auth/...`, `/api/auth//sign-in/email`, `/api/auth/sign-in/email/`, `%2F`, `%2e%2e`, `..`, `?` y `#`, `HEAD`/`OPTIONS`, `GET` a rutas POST) contra la regex de `getAllowedAuthPath` y por HTTP; ninguna variante debe alcanzar un endpoint no permitido ni romper uno permitido.
3. La prueba enumera los descriptores de `createAuth(deps).api` y exige 404 para todos los no permitidos; valora las tres funciones `serverOnly` sin ruta HTTP mencionadas en el checkpoint.
4. Cambios en `session.ts`: no rompen el middleware de sesión (cookie, `banned`, `AuthUser`).
5. El flujo completo sigue funcionando: login con 2FA, cambio de contraseña, cierre de sesiones, `get-session`, auditoría de T18.
6. `docs/api/auth.md` lista exactamente los endpoints disponibles.
7. Alcance: `src/auth/**`, `test/auth/**`, `docs/api/auth.md`.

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
- Al terminar: `hc send t1y "T22 reviewer <veredicto>: specs/001-api-mvp/checkpoints/T22-review.md"`.
