# Encargo T16 — implementer (cambios tras revisión)

- Feature: 001-api-mvp
- ID: T16
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `1067fcc41ebb1ece154b6661848e1fbe4ba8c5b5` (el coordinador **rebasó** tu rama sobre esta punta, que ya incluye T18 y T19; tus 7 commits siguen encima). Haz `pnpm install --frozen-lockfile` al empezar.
- Rama: `feat/001-t16-hardening`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T16`
- Documentos (solo lectura): encargo original `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T16-implementer.md`, revisión `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/checkpoints/T16-review-r1.md`, `MEMORY.md` (S-13), tu checkpoint `specs/001-api-mvp/checkpoints/T16.md`
- Alcance de edición: el mismo del encargo original (`packages/server/test/hardening/**`, `scripts/api-smoke.mjs`, `README.md` sección API, tu checkpoint)
- Pruebas esperadas: `pnpm --filter @fo/server test -- hardening` → verde salvo los casos de lista blanca, que serán rojos hasta que se integre **T22** (en curso en paralelo); `pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T16.md` (añade *Cambios tras revisión*)
- Coordinador: terminal `t1y`

## Tarea

Estado tras el rebase: con T18 integrada, `pnpm --filter @fo/server test -- hardening` da **269/269** (D1 resuelto).

1. **R1 (bloqueante, confirmado):** el inventario de `test/hardening/routes.ts` solo ve `ALL /api/auth/*` y enumera 12 casos a mano. Decisión S-13: `/api/auth/*` será una lista blanca (T22): `POST sign-in/email`, `POST sign-out`, `GET get-session`, `POST two-factor/{enable,disable,verify-totp,verify-backup-code}`, `POST change-password`, `POST revoke-other-sessions`; el resto → 404. Cambia el inventario para que enumere los endpoints **efectivos** de Better Auth (`createAuth(deps).api`: ruta y método de cada descriptor) y exija que cada uno esté en esa lista (con su contrato, permisos y auditoría ya cubiertos) **o** responda 404 por HTTP. Usa `contracts.test.ts`, `permissions-matrix.test.ts` y `audit-coverage.test.ts` de forma coherente con esa lista (copia la lista en tus pruebas como expectativa; T22 exportará `allowedAuthEndpoints` desde `src/auth/`: si ya está integrada cuando termines, contrasta también con ella). Los casos no permitidos quedarán en rojo hasta integrar T22: anótalo en el checkpoint, no los marques `skip`.
2. **R2 (menor, aceptado):** en la matriz, las rutas de sesión (`two-factor/enable`, `disable`, `change-password`…) deben recibir cuerpos **válidos** y exigir 401 exacto para anónimo, separando validación de permisos; usa fixtures independientes cuando la mutación invalide la sesión.
3. Actualiza el reporte de `checkpoints/T16.md`: D1 resuelto por T18; D4 por T19; D2 → T20 y D3 → T21 (bloqueadas, decisión del usuario); R1/R2 atendidos.

## Instrucciones adicionales del coordinador
- No edites `package.json`, lockfile, código de módulos ni `src/auth/**` (es de T22). Sin servidores dev en este paso (el smoke se re-ejecutará en la validación final).
- Checkpoint al iniciar y tras cada avance verificable. Commits locales acotados (`test(api): …`), identidad del usuario, sin push y sin `Co-authored-by`.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol. Sin subagentes, sin push.
- Al terminar o bloquearte: `hc send t1y "T16 implementer <estado>: specs/001-api-mvp/checkpoints/T16.md"`.
