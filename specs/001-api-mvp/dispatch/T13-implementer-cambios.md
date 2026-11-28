# Encargo T13 — implementer (cambios tras revisión)

- Feature: 001-api-mvp
- ID: T13
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `fce9a64479fad56783dbf99f6921f0d56b822c27` (la rama ya tiene sus commits hasta `d2c9577`)
- Rama: `feat/001-t13-social`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T13`
- Documentos (solo lectura): encargo original `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T13-implementer.md`, revisión `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/checkpoints/T13-review-r1.md`, tu checkpoint `specs/001-api-mvp/checkpoints/T13.md`
- Alcance de edición: el mismo del encargo original (`modules/social/{routes,service,repository}.ts`, `packages/shared/src/schemas/social.ts`, `test/social/**`, `docs/api/social.md` y tu checkpoint)
- Pruebas esperadas: `pnpm --filter @fo/server test -- social && pnpm --filter @fo/server test && pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T13.md` (añade *Cambios tras revisión*)
- Coordinador: terminal `t1y`

## Tarea

Corrige el hallazgo **1 (bloqueante, confirmado por el coordinador)**: `createSocialLinkSchema`/`updateSocialLinkSchema` aceptan `https://example.com/a b`, hostnames con tabulador y `https://user:pass@example.com` (el coordinador lo reprodujo con `tsx`). Valida la cadena **original** antes de cualquier normalización: sin espacios ni caracteres de control en ninguna parte, prefijo literal `https://` (minúsculas), `new URL` válido con `protocol === 'https:'`, `username` y `password` vacíos y host no vacío. Mensajes en español. Regresiones POST **y** PATCH para: espacio al inicio/final, espacio en la ruta, tabulador en el host, credenciales, `HTTPS://` y `http://` → 400 `VALIDATION_ERROR`, sin cambios en BD ni filas de bitácora.

## Instrucciones adicionales del coordinador
- `pnpm install --frozen-lockfile` al empezar. No edites `package.json`, lockfile ni nada fuera del alcance.
- Checkpoint al iniciar y tras cada avance verificable. Commit local acotado (`fix(...): …`), identidad del usuario, sin push y sin `Co-authored-by`. Sin servidores dev.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol. Sin subagentes, sin push.
- Al terminar o bloquearte: `hc send t1y "T13 implementer <estado>: specs/001-api-mvp/checkpoints/T13.md"`.
