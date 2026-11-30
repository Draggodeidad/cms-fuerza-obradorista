# Encargo T01 — implementer

- Feature: 003-rendimiento-plan-gratuito
- ID: T01
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `2a76ee28c88ed47659b3f2b750c61b4e1304f850`
- Rama: `feat/003-t01-auth-por-peticion`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/003-T01`
- Documentos (solo lectura): `specs/003-rendimiento-plan-gratuito/spec.md` (U-2…U-4, CA-3, CA-4), `plan.md` (§Diseño 3 y 4, §Pruebas CA-3/CA-4, §Riesgos), `tasks.md` (fila **T01**), `docs/constitution.md` (II.3, II.4 enmendada, III.2, IV.1, IV.2), `docs/adr/0035-*.md`, `docs/adr/0024-*.md`, `MEMORY.md`
- Alcance de edición (únicos archivos permitidos):
  - `packages/server/src/env.ts`
  - `packages/server/src/http/dependencies.ts`
  - `packages/server/src/auth/session.ts`
  - `packages/server/src/auth/handler.ts`
  - `packages/server/src/auth/better-auth.ts` (**solo** si hace falta exportar un tipo; nada del hash, de los plugins ni de la configuración)
  - `packages/server/src/modules/users/service.ts`
  - `packages/server/test/helpers/**`, `packages/server/test/auth/**`, `packages/server/test/users/**` (solo para adaptar a la instancia compartida; cada aserción que cambies, justificada en el checkpoint)
  - `packages/server/test/core/auth-instance.test.ts` (nuevo)
  - `packages/server/scripts/seed-admin.ts` y `seed-admin-remote.ts` (**solo** si construyen `Deps` y el tipo nuevo lo exige)
  - `specs/003-rendimiento-plan-gratuito/checkpoints/T01.md`
- Criterios de aceptación: CA-3 y CA-4.
- Pruebas esperadas:
  - `pnpm --filter @fo/server test -- test/core/auth-instance.test.ts` → verde
  - `pnpm --filter @fo/server test` → verde, sin debilitar aserciones existentes
  - `pnpm lint && pnpm typecheck && pnpm test && pnpm build` → verde
- Checkpoint: `specs/003-rendimiento-plan-gratuito/checkpoints/T01.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t4r`

## Tarea

Implementa la fila **T01** según `plan.md` §Diseño 3 y 4:

1. Un **getter perezoso** de Better Auth asociado a **cada objeto `deps`**: `createAuth(deps)` se llama como mucho una vez por `deps`, la primera vez que se pide, y nunca en la creación de `deps`. Sin caché a nivel de módulo ni compartida entre peticiones. Ponlo en el lugar más simple que respete las capas (II.3) y la inyección por parámetro (II.4): un getter en `Deps` o un helper central que lo derive del objeto `deps`. Evita ciclos de tipos con `import type`.
2. `sessionMiddleware`, `authHandler` y las cinco llamadas de `modules/users/service.ts` (`:95`, `:123`, `:150`, `:212`, `:233`) usan ese mismo getter. `createAuth` sigue recibiendo `deps`, y los hooks de auditoría (ADR-0024) siguen funcionando.
3. Revisa **todos** los lugares que construyen `Deps` (middleware `dependencies()`, helpers de pruebas y scripts) para que ninguno deje una instancia persistente fuera de la petición.
4. **Pruebas** (`test/core/auth-instance.test.ts` + ajustes mínimos): con `vi.spyOn` sobre `createAuth`, siguiendo el patrón de `test/auth/allowlist.test.ts:94` e iniciando el espía después de los fixtures, demuestra:
   - en `POST /api/auth/sign-in/email` (permitido) y en un `GET /api/admin/...` autenticado, **exactamente una** construcción por petición;
   - en una acción de users que usa la API interna de Better Auth (p. ej. crear o desbloquear un usuario), también **una**;
   - dos peticiones seguidas → **dos** instancias distintas (identidad).
   Restaura el espía en cada prueba.

No cambies el alcance de `sessionMiddleware` (eso es T02) ni `createApp`/`hooks.server.ts` (T03). No cambies scrypt ni nada del hash (U-2).

## Instrucciones adicionales del coordinador
- Corre `pnpm install --frozen-lockfile` al empezar. No agregues dependencias.
- **No** toques la cuenta de Cloudflare: nada de `--remote` ni deploy.
- Escribe el checkpoint **al iniciar** y después de cada avance verificable, con hora (`scripts/sdd/now.sh`), tu terminal (`echo $HC_TERMINAL_ID`) y la cuota de Codex. Confírmalo en un commit al terminar.
- Commits locales acotados al alcance, en Conventional Commits en español, con la identidad Git del usuario. **Sin push y sin `Co-authored-by`.**

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin editar fuera del alcance.
- Al terminar o bloquearte: `hc send t4r "T01 implementer <estado>: specs/003-rendimiento-plan-gratuito/checkpoints/T01.md"`.
