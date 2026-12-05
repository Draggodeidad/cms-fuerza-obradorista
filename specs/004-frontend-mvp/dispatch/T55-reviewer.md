# Encargo T55 — reviewer

- Feature: 004-frontend-mvp
- ID: T55 (`fix`: gate del panel con 500 bajo carga)
- Rol: reviewer (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `5659d49`
- Rama: `feat/004-t55-session-under-load`
- HEAD a revisar: `4d97393`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T55`
- Documentos: `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T55-implementer.md` (tarjeta), `checkpoints/T55.md`, `packages/server/src/auth/better-auth.ts`, las ADR de autenticación y límite de intentos en `docs/adr/`, la documentación de `rateLimit` de Better Auth en `node_modules` (busca `customRules` y cómo se calcula la clave de la cubeta). Sin UI: no leas `DESIGN.md` ni skills de diseño.
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T55-review.md` (heredoc entre comillas). Sin commits.

**Ritmo de cuota:** sin suite E2E completa (la corre el coordinador). Filtra las salidas.

1. **Seguridad (lo principal):** `customRules['/get-session'] = false` ¿exime **solo** esa ruta exacta (no prefijos ni otras rutas que coincidan)? ¿Sigue limitado `/sign-in/*`, `/two-factor/*`, `/change-password` y el resto con la regla por defecto? ¿Puede alguien abusar de `get-session` sin límite (coste en D1 por lectura de sesión, enumeración, amplificación)? Compáralo con lo que decían las ADR. Reprodúcelo con las pruebas del servidor (`pnpm --filter @fo/server test -- auth`) y, si hace falta, con una prueba temporal restaurada.
2. **Causa:** ¿la ráfaga de `t55-` reproduce el mecanismo del fallo original (gate con 500 bajo la suite)? ¿Quedan otras rutas de `/api/auth/*` que el panel llame en cada navegación y puedan dar 429?
3. `readSession` (mensaje con el código HTTP), `t55-session.e2e.ts` (IP propia, sin afectar a otras pruebas) y la captura opcional de `playwright.config.ts` (sin la variable, comando idéntico al anterior; comillas).
4. `FO_TASK=T55 pnpm --filter @fo/web test:e2e t55- t03- t05- t15- t16- --workers=3`, `pnpm lint`, `pnpm typecheck`.

Clasifica: **bloqueante** o **sugerencia**, con archivo:línea, reproducción y corrección; distingue lo reproducido de lo deducido. Veredicto explícito. Al terminar: `hc send t6g "T55 reviewer hecho: specs/004-frontend-mvp/checkpoints/T55-review.md"`. Sin subagentes, sin push, sin cambiar permisos.
