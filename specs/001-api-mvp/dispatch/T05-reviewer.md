# Encargo T05 — reviewer

- Feature: 001-api-mvp
- ID: T05
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `35b6795fba87a864437209c29de36ac2cbc9a86d`
- Rama: `feat/001-t05-auth`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T05`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T05**), `docs/constitution.md`, `docs/adr/README.md` y los ADR que apliquen, encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T05-implementer.md`, checkpoint del implementer `specs/001-api-mvp/checkpoints/T05.md`
- Alcance de edición (únicos archivos permitidos):
  - `specs/001-api-mvp/checkpoints/T05-review.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && pnpm --filter @fo/server test -- auth && pnpm test && pnpm lint && pnpm typecheck` → verde
  - `pnpm db:generate && git status --short packages/db` → vacío; migración 0000–0002 desde cero (mueve `apps/web/.wrangler` fuera si `rm` está bloqueado)
  - Opcional: verificación manual con `pnpm db:seed-admin` + `vite dev` en el puerto **5316** (usa un `.dev.vars` local ignorado; ya existe uno en `apps/web/.dev.vars`; no lo copies a tu informe). Detén el servidor.
- Checkpoint: `specs/001-api-mvp/checkpoints/T05-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t1y`

## Tarea

Revisa el diff `35b6795..HEAD` de `feat/001-t05-auth` contra la tarjeta T05, **CA-6** y **CA-7** (S-2, S-6, S-7, S-8, S-11; ADR-0010…0015, ADR-0017; constitución III), el plan
y la constitución. No edites código ni hagas commits. Si ya hay `pnpm install` hecho, corre igualmente
`pnpm install --frozen-lockfile` al empezar.

Comprueba en particular:
1. Better Auth **por petición** (sin instancia ni estado de módulo); opciones contra la versión instalada (1.7.28): `disableSignUp`, mínimo 12, plugins `admin`, `twoFactor`, `captcha` (Turnstile en `sign-in/email` y `change-password`), `rateLimit` en BD activo fuera de producción, 5/min por IP `cf-connecting-ip`, que cubra `sign-in/*` y `two-factor/*`; `trustedOrigins`; `secret`.
2. Cookie de sesión `HttpOnly`, `SameSite=Lax` (y `Secure` en https).
3. Bloqueo HTTP de `/api/auth/sign-up/*`, `/api/auth/admin/*` y recuperación por correo: prueba variantes (mayúsculas, dobles barras, `%2F`, barra final, métodos distintos) para descartar bypass.
4. Barreras en `/api/admin/*`: sin sesión 401, editor en ruta `A` 403, admin 2xx; admin sin 2FA → `TWO_FACTOR_REQUIRED`; `mustChangePassword` → `PASSWORD_CHANGE_REQUIRED` hasta cambiarla (y se limpia al cambiar); `/api/auth/*` fuera de los gates. ¿Hay alguna ruta `/api/admin/*` alcanzable sin pasar por el middleware (p. ej. `/api/admin` sin barra)?
5. Usuario bloqueado: no inicia sesión **y** una sesión existente deja de valer (verifica qué hace el middleware de sesión con `banned`).
6. Admin no puede desactivar su 2FA (S-6); editor sí.
7. Auditoría `login`, `login_failed` (sin contraseña), `logout`; logs sin contraseña, cookie ni token (incluido el del 2FA).
8. `seed-admin.ts`: credenciales del entorno o prompt (nunca argv); contraseña ≥ 12; no imprime la contraseña; escribe en la D1 local.
9. Helpers `asAnon/asEditor/asAdmin/asAdminWithout2FA`: sesiones reales, reutilizables por T08–T16, sin red (`siteverify` interceptado).
10. Migración `0002` + metadatos Drizzle + `database.sql` coherentes; 0000/0001 intactas.
11. Ampliaciones autorizadas: `wrangler.test.jsonc`/`vitest.config.ts`/`test/env.d.ts` (solo bindings de prueba), `test/core/app-type.test.ts` (usar `asEditor`), `packages/db/migrations/meta/{_journal.json,0002_snapshot.json}`. Ningún `.dev.vars` en commits.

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
- Sin subagentes, sin push, sin commits, sin editar nada salvo tu checkpoint. Solo para la verificación manual opcional: `vite dev` en el puerto 5316, y detenlo después. Deja `git status` limpio salvo tu checkpoint.
- Al terminar: `hc send t1y "T05 reviewer <veredicto>: specs/001-api-mvp/checkpoints/T05-review.md"`.
