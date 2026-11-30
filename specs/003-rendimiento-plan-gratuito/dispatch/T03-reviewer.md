# Encargo T03 — reviewer

- Feature: 003-rendimiento-plan-gratuito
- ID: T03
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `0d2e4a71d994437f979ce4df8d9fd981df5b7c9e`
- Rama: `feat/003-t03-app-por-isolate`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/003-T03`
- Documentos (solo lectura): `specs/003-rendimiento-plan-gratuito/spec.md` (U-3, CA-1, CA-4), `plan.md` (§Contexto con la auditoría de closures, §Diseño 1, §Riesgos), `docs/constitution.md` (II.4 enmendada), `docs/adr/0035-router-hono-por-isolate.md`, el encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/003-rendimiento-plan-gratuito/dispatch/T03-implementer.md` y su checkpoint `specs/003-rendimiento-plan-gratuito/checkpoints/T03.md`
- Alcance de edición (único archivo permitido):
  - `specs/003-rendimiento-plan-gratuito/checkpoints/T03-review.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test` → verde
  - `pnpm --filter @fo/server test -- test/core/app-isolation.test.ts` → verde (repítela 3 veces)
- Checkpoint: `specs/003-rendimiento-plan-gratuito/checkpoints/T03-review.md` (plantilla + *Hallazgos* y *Veredicto*). **Comprueba con `wc -c` que no quede vacío antes de avisar.**
- Coordinador: terminal `t4r`

## Tarea

Revisa el diff `0d2e4a7..HEAD`. No edites código ni hagas commits. Es el cambio de mayor riesgo de seguridad de la feature: una app compartida por isolate.

1. **Fuga de estado entre peticiones:** rehaz tú la auditoría de closures del plan sobre el código **integrado** (T01 y T02 incluidas): cada middleware de `app.ts` y `http/**`, `auth/**` y cada `create*Routes()`. ¿Hay algo que guarde datos de una petición, `env`, `deps`, Better Auth, Drizzle o el usuario en una variable que sobreviva a la petición, incluidos `let` de módulo, `Map`/`Set`, cachés, `??=` o propiedades de objetos compartidos? Busca también en `modules/*/service.ts` y `repository.ts` estado de módulo (`grep -rnE "^(let|var) |new Map\(|new Set\(|\?\?=" packages/server/src`).
2. **Hono:** ¿`app.fetch` crea un `Context` nuevo por llamada y nada mutable se comparte entre llamadas concurrentes, salvo la compilación del router? Lee `node_modules/hono` (versión instalada): `hono-base`, `compose`, los routers.
3. **Pruebas:** ¿`app-isolation.test.ts` demuestra lo de CA-1 (misma instancia, secuencial y concurrente, `env` y actores distintos, sin cruces de usuario, `requestId` ni `deps`)? ¿El `env` de las dos peticiones es de verdad distinto? ¿Algo se probó solo en `createApp()` y no en el camino de `getApp()`?
4. **Hook:** `ctx` sigue creándose por petición. ¿`createApp()` sigue siendo independiente (instancias nuevas) y lo usan las pruebas existentes?
5. Conventional Commits en español con la identidad del usuario y sin `Co-authored-by`.

**No** toques la cuenta de Cloudflare.

Cada hallazgo lleva severidad (`bloqueante` | `menor` | `nota`), archivo:línea, qué falla, cómo reproducirlo y la corrección sugerida. Veredicto: `aprobado` | `cambios`.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Sin subagentes, sin push, sin commits, sin editar fuera del alcance.
- Al terminar: `hc send t4r "T03 reviewer <veredicto>: specs/003-rendimiento-plan-gratuito/checkpoints/T03-review.md"`.
