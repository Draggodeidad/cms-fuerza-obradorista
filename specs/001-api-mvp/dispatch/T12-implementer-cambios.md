# Encargo T12 — implementer (cambios tras revisión)

- Feature: 001-api-mvp
- ID: T12
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `6597e3bc391012496e1a1b69f73dc13ce4373fac` (la rama ya tiene `5b29f66`, `331bc68`)
- Rama: `feat/001-t12-albums`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T12`
- Documentos (solo lectura): encargo original `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T12-implementer.md`, revisión `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/checkpoints/T12-review-r1.md`, tu checkpoint `specs/001-api-mvp/checkpoints/T12.md`, `packages/shared/src/schemas/public.ts` (T06, `publicSlugSchema` con `.max(200)`)
- Alcance de edición: el mismo del encargo original (`modules/albums/{routes,service,repository}.ts`, `packages/shared/src/schemas/albums.ts`, `test/albums/**`, `docs/api/albums.md`, tu checkpoint)
- Pruebas esperadas: `pnpm --filter @fo/server test -- albums && pnpm --filter @fo/server test && pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T12.md` (añade *Cambios tras revisión*)
- Coordinador: terminal `t1y`

## Tarea

Corrige el hallazgo **1 (bloqueante, confirmado por el coordinador)**: el slug de álbum admite hasta
300 caracteres (explícito y generado, más el sufijo `-N`), pero la lectura pública (T06) solo acepta
200 (`publicSlugSchema.max(200)`), así que un álbum publicado con un slug de 201–300 no se puede abrir.

**Decisión del coordinador (vale para todos los módulos con slug):** el máximo del slug es **200**.
- Esquemas de `schemas/albums.ts`: slug explícito `max(200)`.
- Slug generado: `slugify(title)` truncado a 200 sin guiones finales, y al añadir `-N` se recorta la
  base para que el total siga siendo ≤ 200.
- Pruebas: slug explícito de 201 → 400; dos títulos de 300 caracteres → slugs ≤ 200 distintos; un álbum
  publicado con slug de 200 se lee con `getAlbumBySlug` (lector público de T06, solo lectura).
- `docs/api/albums.md`: el límite es 200.

## Instrucciones adicionales del coordinador
- `pnpm install --frozen-lockfile` al empezar. No edites `package.json`, lockfile, `schemas/public.ts` ni nada fuera del alcance.
- Checkpoint al iniciar y tras cada avance verificable. Commit local acotado (`fix(albums): …`), identidad del usuario, sin push y sin `Co-authored-by`. Sin servidores dev.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol. Sin subagentes, sin push.
- Al terminar o bloquearte: `hc send t1y "T12 implementer <estado>: specs/001-api-mvp/checkpoints/T12.md"`.
