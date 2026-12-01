# Encargo T38 — implementer

- Feature: 004-frontend-mvp
- ID: T38 (`fix` serial: `@fo/web lint`)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `a665cf5a706983d9865ac5f9ac334c954d22f457`
- Rama: `feat/004-t38-web-lint`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T38`
- Documentos (solo lectura): tarjeta T38 de `specs/004-frontend-mvp/tasks.md`, `apps/web/AGENTS.md`, `.prettierignore`, `package.json`
- Alcance de edición: `apps/web/package.json` (solo el script `lint`) y `specs/004-frontend-mvp/checkpoints/T38.md`
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T38.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t6g`

## Tarea
`pnpm --filter @fo/web lint` (`eslint src && prettier --check src`) falla en `src/worker-configuration.d.ts`, generado y excluido en el `.prettierignore` de la raíz, que Prettier no lee al correr dentro de `apps/web`. Haz que lo respete (p. ej. `--ignore-path`, conservando también el comportamiento por defecto con `.gitignore`) sin copiar la lista ni editar el archivo generado.

## Verificación
`pnpm install --frozen-lockfile && pnpm --filter @fo/web lint && pnpm lint` verde; introduce a propósito una falta de formato en un archivo de `apps/web/src`, comprueba que `pnpm --filter @fo/web lint` falla y reviértela; `git diff --stat` contra la base: solo `apps/web/package.json` y el checkpoint. El lockfile no cambia.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin editar fuera del alcance. Commit local en español (`fix(web): …`), sin `Co-authored-by`. Árbol limpio.
- Al terminar: `hc send t6g "T38 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T38.md"`.
