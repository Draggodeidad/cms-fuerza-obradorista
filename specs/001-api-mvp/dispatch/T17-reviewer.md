# Encargo T17 — reviewer

- Feature: 001-api-mvp
- ID: T17
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `6334b4adf854d208df45d110fac446dd5035ff72`
- Rama: `feat/001-t17-sveltekit-audit`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T17`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T17**), `docs/constitution.md`, `docs/adr/README.md` y los ADR que apliquen, encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T17-implementer.md`, checkpoint del implementer `specs/001-api-mvp/checkpoints/T17.md`
- Alcance de edición (únicos archivos permitidos):
  - `specs/001-api-mvp/checkpoints/T17-review.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm audit --prod --audit-level high` → verde
  - `pnpm dev` en el puerto **5318** (por CLI: `cd apps/web && pnpm exec vite dev --host 127.0.0.1 --port 5318 --strictPort`) + `curl -s localhost:5318/api/health` → `{"status":"ok"}`; después detén el servidor y comprueba que el puerto quedó cerrado
- Checkpoint: `specs/001-api-mvp/checkpoints/T17-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t1y`

## Tarea

Revisa el diff `6334b4a..HEAD` de `feat/001-t17-sveltekit-audit` contra la tarjeta T17, sus criterios (`pnpm audit --prod --audit-level high` exit 0; CA-1 sigue en verde) y ADR-0002, el plan
y la constitución. No edites código ni hagas commits. Si ya hay `pnpm install` hecho, corre igualmente
`pnpm install --frozen-lockfile` al empezar.

Comprueba en particular:
1. `@sveltejs/kit` ≥ 3.1.1 (3.4.1) y adaptador/plugins compatibles con versiones exactas; ningún otro cambio de versión sin justificar en el lockfile (revisa el diff de `pnpm-lock.yaml`).
2. `apps/web/src/hooks.server.ts`: `env` y `waitUntil` de `cloudflare:workers`, `ctx` creado **por petición**; verifica contra la documentación oficial (guía de migración a Kit 3 / adapter-cloudflare) que es el mecanismo soportado y que `waitUntil` importado se asocia a la petición activa. Sin estado de petición a nivel de módulo (constitución II.4; ADR-0002). Valora el `passThroughOnException` que lanza error y `props: {}`.
3. `apps/web/wrangler.jsonc`: se eliminó `main`; confirma que el adaptador 9 lo genera/no lo necesita y que se conservan `DB` (con `migrations_dir`), `MEDIA`, vars, `compatibility_date`, `nodejs_compat`, `observability.enabled`. Comprueba que `pnpm db:migrate:local` sigue funcionando (`rm -rf apps/web/.wrangler` antes; hoy no hay migraciones en esta base, así que basta con que el comando no falle por la config).
4. `app.d.ts`/`tsconfig.json`: los tipos de `env` siguen viniendo de `worker-configuration.d.ts` (bindings `DB`, `MEDIA`, vars y secretos).
5. Los avisos que quedan en `pnpm audit --prod` (moderada de esbuild vía drizzle-kit) son ajenos a la subida y están listados en el checkpoint.
6. `README.md`: solo la sección *Desarrollo*.
7. Alcance: solo `apps/web/**`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `packages/server/package.json` (peers) y `README.md`.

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
- Sin subagentes, sin push, sin commits, sin editar nada salvo tu checkpoint. Solo levanta el servidor dev para la verificación de health en el puerto 5318 y detenlo después. Deja `git status` limpio salvo tu checkpoint.
- Al terminar: `hc send t1y "T17 reviewer <veredicto>: specs/001-api-mvp/checkpoints/T17-review.md"`.
