# Encargo T05 — implementer (cambios tras revisión)

- Feature: 001-api-mvp
- ID: T05
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `35b6795fba87a864437209c29de36ac2cbc9a86d` (la rama ya tiene `a1d1d26`…`19ad41e`)
- Rama: `feat/001-t05-auth`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T05`
- Documentos (solo lectura): encargo original `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T05-implementer.md` (alcance con sus ampliaciones y criterios vigentes), revisión `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/checkpoints/T05-review-r1.md`, tu checkpoint `specs/001-api-mvp/checkpoints/T05.md`
- Alcance de edición: el mismo del encargo original (en la práctica, `packages/server/src/auth/**`, `packages/server/test/auth/**`, `docs/api/auth.md` si cambia algo, y tu checkpoint)
- Pruebas esperadas: `pnpm --filter @fo/server test -- auth && pnpm --filter @fo/server test && pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T05.md` (añade una sección *Cambios tras revisión*)
- Coordinador: terminal `t1y`

## Tarea

Corrige el hallazgo **H1 (bloqueante, confirmado por el coordinador)**: los rechazos de
`POST /api/auth/two-factor/verify-totp` y `POST /api/auth/two-factor/verify-backup-code` durante un
login pendiente (cookie del desafío `twoFactorRedirect`) no escriben `login_failed` en
`audit_log`. En `packages/server/src/auth/handler.ts` el registro de fallos solo se hace para
`POST /sign-in/email`.

- Registra `login_failed` cuando falle cualquiera de los dos verificadores **en un login pendiente**,
  incluidos los rechazos del limitador (429) y del captcha si aplica. Resuelve el usuario/correo desde
  el desafío validado cuando sea posible (si no, `user_email` null y `metadata` con el paso, p. ej.
  `{ step: "two_factor" }`). **Nunca** guardes códigos, cookies ni tokens.
- Distingue el alta de 2FA con sesión ya iniciada (`two-factor/enable`, `verify-totp` con sesión
  activa para confirmar el alta) de un intento de login: esos no son `login_failed`.
- Regresiones en `test/auth/**`: TOTP inválido y código de respaldo inválido en un login pendiente →
  una fila `login_failed` cada uno, sin el código en `metadata`; conserva la prueba de que el desafío
  pendiente no registra `login`.

## Instrucciones adicionales del coordinador
- `pnpm install --frozen-lockfile` al empezar. No edites `package.json`, lockfile ni nada fuera del alcance.
- Checkpoint al iniciar y tras cada avance verificable (rama, último commit, archivos sin commit, pruebas con hora, bloqueo, siguiente acción).
- Commit local acotado (`fix(auth): …`), identidad del usuario, sin push y sin `Co-authored-by`. Sin servidores dev salvo que los necesites para reproducir (puerto 5315, detenlo después).

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol. Sin subagentes, sin push.
- Al terminar o bloquearte: `hc send t1y "T05 implementer <estado>: specs/001-api-mvp/checkpoints/T05.md"`.
