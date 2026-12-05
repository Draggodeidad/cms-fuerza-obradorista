# Encargo T03 — implementer (cambios 1)

- Feature: 004-frontend-mvp
- ID: T03
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `4a3ee4eda78933b873100acd379d54ca110bf765`
- Rama: `feat/004-t03-session`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T03`
- Alcance: el de `dispatch/T03-implementer.md`, más `apps/web/e2e/t02-tooling.e2e.ts` (solo la prueba del doble de Turnstile) y `apps/web/e2e/fixtures/**` (solo lo que pida el punto 4). No toques `T03-review.md` (léelo: hallazgos 1–5 confirmados; el 6 descartado: el PIN de Bits UI no se usa).
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T03.md` (añade, no reescribas; cabecera al día)
- Coordinador: terminal `t6g`

Partes de `9a99d34`. Antes de editar relee el plan (§Sesión y gates, §Cliente de la API, §CSP y cabeceras), `docs/api/auth.md`, `apps/web/AGENTS.md` y `DESIGN.md`. Tres bloques con commit, sin parar entre ellos; avisa solo al final.

**Bloque 1 · contrato**
1. Un solo mapeador para las dos vías: el cliente `hc` y el cliente oficial de Better Auth (`{ data, error }`, con estado y `X-Retry-After`; no por `message`). Pruebas con las formas reales del cliente.
2. 2xx: 204 sin cuerpo es éxito; un cuerpo no JSON es `unexpected` con `requestId`. `call` infiere el tipo del cliente `hc`, sin `as` sobre datos sin comprobar ni tipos a mano donde `InferResponseType` sirva.
3. Códigos de Better Auth en un mapa propio, consultado con `Object.hasOwn`; los textos de interfaz y los de demostración en exportaciones aparte (los de demostración solo los importa la sección de `/dev/ui`). Cubre todos los códigos que emite `packages/server` y las reglas 429.

**Bloque 2 · sesión, CSP y Turnstile**
4. `(session)/+layout.server.ts` no depende de `url` (`untrack`), como dice el plan; demuestra que navegar entre páginas del panel no repite la lectura y que un 403 de gate **real** en una petición (no un evento emitido a mano) relee y redirige, en el orden contraseña → 2FA. 401 en una petición → `session-expired`. Si la relectura falla: aviso de error con «Reintentar», sin perder la página ni tratarla como anónima.
5. CSP: quita `challenges.cloudflare.com` de `connect-src` y trata `/dev/ui` como panel solo en desarrollo. E2E de cabeceras y CSP, público frente a panel (`/`, `/admin/login`, `/admin`, 404), con captura de violaciones; y la misma comprobación contra el build (`--project=preview`, sin `/dev/ui`). Sin `unsafe-*` en `script-src`; `frame-ancestors`, HSTS, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `no-store` en panel, `noindex` en todo. La prueba del doble de Turnstile de T02 se mueve a una superficie que lo permite, sin relajar la CSP pública.
6. Turnstile: tiempo límite con limpieza y reintento, `language: 'es'` (valida el código que admite el servicio), tema claro, `timeout-callback` y `unsupported-callback`, caducidad con salida, token nuevo por operación, doble montaje, desmontaje durante la carga. Pruebas de todos, sin red real.

**Bloque 3 · interfaz y cierre**
7. `ui/button` en el widget y en la sección; error con icono y texto; separación según `DESIGN.md`; avisos de éxito, error, información y con acción en el catálogo. Capturas de cada uno y de sesión no leída. Míralas todas.
8. `## Skills` con tabla completa (Taste Skill, Impeccable con banner, Emil Kowalski; corregido, descartado, propuestas) en el último commit, y las decisiones para ADR-0036 con sus alternativas (panel sin SSR, CSP por superficie, HSTS con `includeSubDomains`, lectura de sesión por petición).

Verificación: `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T03 pnpm --filter @fo/web test:e2e` (la suite **completa**, sin filtro) `&& scripts/frontend/screenshots.sh T03 && scripts/frontend/screenshots.sh T03 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T03.md && pnpm test && pnpm build && FO_TASK=T03 FO_PREVIEW=1 pnpm --filter @fo/web test:e2e t03- --project=preview && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`. Commits en español sin `Co-authored-by`; árbol limpio salvo `T03-review.md`; puertos 5203/5403 cerrados. «Bloqueado» solo por un archivo fuera de alcance, red o permiso. Aviso: `hc send t6g "T03 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T03.md"`.
