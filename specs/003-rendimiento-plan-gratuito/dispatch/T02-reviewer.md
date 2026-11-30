# Encargo T02 — reviewer

- Feature: 003-rendimiento-plan-gratuito
- ID: T02
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `2de4e6528c5da620832987ed3d207f1d5f7cc0cd`
- Rama: `feat/003-t02-sesion-acotada`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/003-T02`
- Documentos (solo lectura): `specs/003-rendimiento-plan-gratuito/spec.md` (U-4, CA-2, CA-4), `plan.md` (§Diseño 2), `tasks.md` (fila T02), `docs/constitution.md` (III.2, IV.2), `MEMORY.md` (S-13), el encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/003-rendimiento-plan-gratuito/dispatch/T02-implementer.md` (incluida la ampliación a `permissions-matrix.test.ts`) y su checkpoint `specs/003-rendimiento-plan-gratuito/checkpoints/T02.md`
- Alcance de edición (único archivo permitido):
  - `specs/003-rendimiento-plan-gratuito/checkpoints/T02-review.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test` → verde
  - `pnpm --filter @fo/server test -- test/core/session-scope.test.ts test/hardening` → verde
- Checkpoint: `specs/003-rendimiento-plan-gratuito/checkpoints/T02-review.md` (plantilla + *Hallazgos* y *Veredicto*). **Comprueba con `wc -c` que no quede vacío antes de avisar.**
- Coordinador: terminal `t4r`

## Tarea

Revisa el diff `2de4e65..HEAD`. No edites código ni hagas commits. Comprueba en particular:
1. **Seguridad (III.2):** ¿existe **alguna** ruta de `/api/admin/*` que pueda llegar a `requireRole`/`accountGates` o a su handler sin pasar por `sessionMiddleware`? Prueba variantes de matching de Hono: `/api/admin`, `/api/admin/`, dobles barras, mayúsculas, codificación `%2F`, `HEAD`/`OPTIONS`, y los grupos montados con `.route()`. Si `c.var.user` llega `null` por no resolver la sesión, ¿el resultado es siempre 401 (nunca un acceso)?
2. **Auth:** las rutas cerradas siguen sin resolver la sesión (404); las abiertas conservan `disableRefresh` y su auditoría; el orden `sessionMiddleware` → `authHandler` se mantiene.
3. **U-4:** `/api/health`, `/media/*` y las `/api/*` desconocidas no resuelven la sesión ni renuevan la cookie. ¿Cambia algo más (códigos, cuerpos, `noStore`, noindex, `x-request-id`)?
4. **Pruebas:** ¿`session-scope.test.ts` demuestra cero o una construcción y el conteo de consultas como pide el encargo? ¿El cambio en `permissions-matrix.test.ts` conserva la salvaguarda ante un catch-all nuevo (prueba mental: si alguien añade `app.all('/api/*', x)`, ¿falla la prueba)? ¿Se debilitó alguna aserción?
5. Conventional Commits en español con la identidad del usuario y sin `Co-authored-by`.

**No** toques la cuenta de Cloudflare.

Cada hallazgo lleva severidad (`bloqueante` | `menor` | `nota`), archivo:línea, qué falla, cómo reproducirlo y la corrección sugerida. Veredicto: `aprobado` | `cambios`.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Sin subagentes, sin push, sin commits, sin editar fuera del alcance.
- Al terminar: `hc send t4r "T02 reviewer <veredicto>: specs/003-rendimiento-plan-gratuito/checkpoints/T02-review.md"`.
