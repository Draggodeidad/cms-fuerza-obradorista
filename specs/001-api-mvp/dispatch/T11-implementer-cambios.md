# Encargo T11 — implementer (cambios tras revisión)

- Feature: 001-api-mvp
- ID: T11
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `6597e3bc391012496e1a1b69f73dc13ce4373fac` (la rama ya tiene `9491f55`, `a089031`)
- Rama: `feat/001-t11-posts-state`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T11`
- Documentos (solo lectura): encargo original `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T11-implementer.md`, revisión `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/checkpoints/T11-review-r1.md`, tu checkpoint `specs/001-api-mvp/checkpoints/T11.md`, `packages/shared/src/schemas/public.ts` (T06, `publicSlugSchema.max(200)`)
- Alcance de edición: el mismo del encargo original (`modules/posts/{routes,service,repository}.ts`, `packages/shared/src/schemas/posts.ts`, `test/posts-state/**`, `docs/api/posts.md`, tu checkpoint)
- Pruebas esperadas: `pnpm --filter @fo/server test -- posts && pnpm --filter @fo/server test && pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T11.md` (añade *Cambios tras revisión*)
- Coordinador: terminal `t1y`

## Tarea

1. **H1 (bloqueante, confirmado por el coordinador):** `transitionPost('publish')` valida el texto
   alternativo actual de los medios pero publica el `contentHtml` guardado antes (con el alt viejo).
   Al publicar, **regenera** `contentHtml` con `renderContent` + los medios ya obtenidos para validar
   y guárdalo en el **mismo** UPDATE condicionado al estado/`updatedAt`. Regresión: imagen del cuerpo
   (también anidada en lista/cita) con alt vacío → publicar 400 → corregir el alt en la biblioteca →
   publicar 200 → el `contentHtml` del detalle admin **y** de `getPostBySlug` (lector público T06,
   solo lectura) contiene el alt corregido.
2. **Límite de slug (decisión del coordinador, descubierta en la revisión de T12):** el máximo del slug
   de nota es **200** (lo que acepta la lectura pública). `schemas/posts.ts`: slug explícito
   `max(200)`; `availableSlug`: base truncada a 200 sin guiones finales y sufijo `-N` dentro de 200.
   Ajusta tu prueba de títulos de 300 caracteres (slugs ≤ 200 y distintos) y añade: slug explícito de
   201 → 400; nota publicada con slug de 200 → `getPostBySlug` la encuentra. `docs/api/posts.md`: 200.
   Las pruebas de `test/posts/**` (T10) deben seguir en verde; si alguna asume 300, avisa antes de tocarla
   (está fuera de tu alcance).

## Instrucciones adicionales del coordinador
- `pnpm install --frozen-lockfile` al empezar. No edites `package.json`, lockfile, `schemas/public.ts` ni nada fuera del alcance.
- Checkpoint al iniciar y tras cada avance verificable. Commits locales acotados (`fix(posts): …`), identidad del usuario, sin push y sin `Co-authored-by`. Sin servidores dev.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol. Sin subagentes, sin push.
- Al terminar o bloquearte: `hc send t1y "T11 implementer <estado>: specs/001-api-mvp/checkpoints/T11.md"`.
