# Encargo T38 — reviewer

- Feature: 004-frontend-mvp
- ID: T38
- Rol: reviewer (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `a665cf5a706983d9865ac5f9ac334c954d22f457`
- Rama: `feat/004-t38-web-lint`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T38`
- Documentos: tarjeta T38 de `specs/004-frontend-mvp/tasks.md`
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T38-review.md`, sin commits

Revisa `git diff a665cf5..HEAD` (una línea): ¿el script respeta `.prettierignore` y `.gitignore` de la raíz, sigue revisando todo lo demás de `src` y no cambia dependencias ni lockfile? Corre `pnpm --filter @fo/web lint` y comprueba con `prettier --list-different`/`--check` que un archivo mal formateado se detecta (revierte). Sé breve. Veredicto `aprobado` o `cambios`. Aviso: `hc send t6g "T38 reviewer hecho: specs/004-frontend-mvp/checkpoints/T38-review.md"`. Sin subagentes ni push.
