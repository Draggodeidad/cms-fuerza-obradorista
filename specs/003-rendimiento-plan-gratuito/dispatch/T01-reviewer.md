# Encargo T01 — reviewer

- Feature: 003-rendimiento-plan-gratuito
- ID: T01
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `2a76ee28c88ed47659b3f2b750c61b4e1304f850`
- Rama: `feat/003-t01-auth-por-peticion`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/003-T01`
- Documentos (solo lectura): `specs/003-rendimiento-plan-gratuito/spec.md` (U-2…U-4, CA-3 con la excepción de `removalAuth`, CA-4), `plan.md` (§Diseño 3 y 4), `tasks.md` (fila T01), `docs/constitution.md` (II.3, II.4 enmendada, III.2, IV), `docs/adr/0035-*.md`, `docs/adr/0024-*.md`, el encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/003-rendimiento-plan-gratuito/dispatch/T01-implementer.md` y su checkpoint `specs/003-rendimiento-plan-gratuito/checkpoints/T01.md`
- Alcance de edición (único archivo permitido):
  - `specs/003-rendimiento-plan-gratuito/checkpoints/T01-review.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test` → verde
  - `pnpm --filter @fo/server test -- test/core/auth-instance.test.ts` → verde (repítela 2 veces)
- Checkpoint: `specs/003-rendimiento-plan-gratuito/checkpoints/T01-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*). **Comprueba con `wc -c` que el archivo no quede vacío antes de avisar.**
- Coordinador: terminal `t4r`

## Tarea

Revisa el diff `2a76ee2..HEAD` de `feat/003-t01-auth-por-peticion` contra la fila T01, CA-3, CA-4, el plan §3–4 y la constitución. No edites código ni hagas commits.

Comprueba en particular:
1. **Aislamiento entre peticiones (seguridad):** `createDeps` guarda la instancia en un `let` por objeto `deps`. ¿Existe **algún** camino por el que una instancia de Better Auth, o un `deps`, sobreviva a su petición? Revisa el middleware `dependencies()`, `testDeps`, `seed-admin.ts` y `seed-admin-remote.ts`, y cualquier otro constructor de `Deps` (`grep -rn "Deps\b\|createDeps\|getAuth" packages/server`).
2. **`removalAuth`:** usa una instancia propia y aislada (`createAuth(deps)`). ¿Hay otro lugar que modifique `$context` o el adapter de la instancia compartida? ¿El adapter de Drizzle es por instancia, o algo de `drizzleAdapter` se comparte entre instancias (lee `auth/better-auth.ts` y `node_modules/better-auth`)?
3. **Comportamiento igual (CA-4):** session, handler y users se comportan igual que antes con la misma instancia: hooks de auditoría (ADR-0024), cookies de renovación, `disableRefresh`, la lista blanca y los errores de `callAuth`. ¿Compartir la instancia entre `sessionMiddleware` y `authHandler` cambia algo del estado interno de Better Auth en una petición de auth (p. ej. `ctx.context.session`, `newSession` o caches internos por instancia)?
4. **Pruebas:** ¿demuestran «exactamente una» compartida por petición, instancias distintas entre peticiones y el aislamiento de `removalAuth`? ¿Los espías se restauran siempre? ¿Se debilitó alguna aserción existente?
5. **Tipos y capas:** `Deps.getAuth` con `import type` de `createAuth`: ¿crea un ciclo real o solo de tipos? ¿Respeta II.3?
6. Sin cambios en scrypt (U-2); Conventional Commits en español con la identidad del usuario y sin `Co-authored-by`.

**No** toques la cuenta de Cloudflare.

Cada hallazgo lleva severidad (`bloqueante` | `menor` | `nota`), archivo:línea, qué falla, cómo reproducirlo y la corrección sugerida. Veredicto: `aprobado` | `cambios`.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin commits, sin editar fuera del alcance.
- Al terminar: `hc send t4r "T01 reviewer <veredicto>: specs/003-rendimiento-plan-gratuito/checkpoints/T01-review.md"`.
