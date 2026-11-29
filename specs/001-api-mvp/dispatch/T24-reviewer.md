# Encargo T24 — reviewer

- Feature: 001-api-mvp
- ID: T24
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `304e7a4`
- Rama: `feat/001-t24-prod-deps`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T24`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T24**), `docs/constitution.md`, `docs/adr/README.md` y los ADR que apliquen, encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T24-implementer.md`, checkpoint del implementer `specs/001-api-mvp/checkpoints/T24.md`
- Alcance de edición (únicos archivos permitidos):
  - `specs/001-api-mvp/checkpoints/T24-review.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → verde
  - `pnpm audit --prod` → 0; `pnpm why --prod drizzle-kit` → vacío
  - `pnpm db:generate && git diff --exit-code packages/db` → sin deriva
- Checkpoint: `specs/001-api-mvp/checkpoints/T24-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t1y`

## Tarea

Revisa el diff `304e7a4..HEAD` de `feat/001-t24-prod-deps` contra la tarjeta T24, CA-22, el plan
y la constitución. No edites código ni hagas commits. Si ya hay `pnpm install` hecho, corre igualmente
`pnpm install --frozen-lockfile` al empezar.

Comprueba en particular:
1. **Sin silenciar avisos:** ni `auditConfig.ignore*`, ni nivel de audit más permisivo, ni `--no-optional`; el *hook* solo quita el *peer* `drizzle-kit` de `better-auth@1.7.28` (acotado por nombre **y** versión).
2. **Lockfile:** el diff `304e7a4..HEAD -- pnpm-lock.yaml` solo quita la arista `better-auth → drizzle-kit` y agrega `pnpmfileChecksum`; ninguna versión cambia. `pnpm install --frozen-lockfile` reproduce en un árbol limpio.
3. **Runtime:** Better Auth no necesita `drizzle-kit` en producción. Busca en `node_modules/better-auth/dist/**` importaciones de `drizzle-kit` alcanzables desde lo que usa `packages/server/src` (adaptador Drizzle, plugins admin/twoFactor/captcha). Si encuentras una, explica si el bundle del Worker la incluye (`pnpm build` y busca `drizzle-kit` en `apps/web/.svelte-kit/cloudflare/**`).
4. **CI:** `.github/workflows/ci.yml` lee el pnpmfile sin cambios (`pnpm install --frozen-lockfile`). ¿Hay algún flag como `--ignore-pnpmfile` o una config que lo desactive?
5. **Lint y formato:** `.pnpmfile.cjs` pasa ESLint/Prettier o queda excluido por una regla existente; `scripts/check-architecture.mjs` no se ve afectado.
6. **README:** la nota explica por qué existe el *hook*, a qué versión aplica y cuándo retirarlo; sin datos sensibles.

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
- Al terminar: `hc send t1y "T24 reviewer <veredicto>: specs/001-api-mvp/checkpoints/T24-review.md"`.
