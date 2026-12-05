# Encargo T03 — implementer

- Feature: 004-frontend-mvp
- ID: T03 (Capa de datos y sesión del panel, errores, toasts, Turnstile y CSP)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `4a3ee4eda78933b873100acd379d54ca110bf765`
- Rama: `feat/004-t03-session`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T03`
- Documentos (solo lectura): `specs/004-frontend-mvp/spec.md` (CA-29, CA-30, CA-53 y supuestos S-20…S-53), `specs/004-frontend-mvp/plan.md` (§Diseño completo: rutas, §Cliente, §CSP, sesión, textos; §Propiedad de archivos; §Riesgos), tarjeta T03 (abajo), `docs/constitution.md`, `docs/adr/` (0035 y los que cite el plan), `docs/api/**`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/inventario-pantallas.md` (filas C-21, C-22, C-23 y C-25 de su §2 y las secciones normativas de errores, sesión y Turnstile), `docs/frontend/skills.md`, `docs/frontend/herramientas.md`
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - `apps/web/src/hooks.server.ts`
  - `apps/web/vite.config.ts` (solo `csp`)
  - `apps/web/src/lib/server/csp.ts`
  - `apps/web/src/lib/server/csp.test.ts`
  - `apps/web/src/lib/api-client/**`
  - `apps/web/src/lib/session/**`
  - `apps/web/src/lib/components/admin/turnstile/**`
  - `apps/web/src/lib/components/admin/toaster/**`
  - `apps/web/src/routes/+layout.ts`
  - `apps/web/src/routes/admin/+layout.ts`
  - `apps/web/src/routes/admin/+layout.svelte`
  - `apps/web/src/routes/admin/(session)/+layout.server.ts`
  - `apps/web/src/routes/admin/(session)/(panel)/(gated)/+layout.server.ts`
  - `apps/web/src/routes/admin/login/**` (provisional)
  - `apps/web/src/routes/admin/(session)/cuenta/contrasena/**` (provisional)
  - `apps/web/src/routes/admin/(session)/(panel)/cuenta/**` (provisional)
  - `apps/web/src/routes/admin/(session)/(panel)/(gated)/+page.svelte` (provisional)
  - `packages/shared/src/ui-text/common.ts`
  - `packages/shared/src/ui-text/errors.ts`
  - `packages/shared/src/ui-text/auth.ts`
  - `apps/web/e2e/t03-*.e2e.ts`
  - `apps/web/e2e/shots/t03.shots.ts`
  - `apps/web/src/routes/dev/ui/sections/t03-*.svelte`
  - `specs/004-frontend-mvp/evidence/T03/**`
  - `specs/004-frontend-mvp/checkpoints/T03.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T03`
  - `pnpm --filter @fo/web test -- api-client session csp`
  - `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && pnpm --filter @fo/web test:e2e t03- && scripts/frontend/screenshots.sh T03 && scripts/frontend/screenshots.sh T03 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T03.md`
  - `pnpm --filter @fo/web test:e2e --grep @csp` · `pnpm test` · `pnpm build` · `pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T03.md` (plantilla `specs/_templates/checkpoint-worker.md`, más `## Skills`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

#### T03 — Capa de datos y sesión del panel, errores, toasts, Turnstile y CSP
- **Objetivo:** un solo camino para pedir datos, traducir errores y decidir a dónde va cada sesión.
- **Rama:** `feat/004-t03-session` · **Tanda:** 2 · **Tamaño:** L · **Puerto:** 5203 (`preview` 5403)
- **Depende de:** T01, T02, T04 (2026-11-30: su evidencia es `/dev/ui#t03` y la página la crea T04)
- **Inventario:** C-21, C-22, C-23, C-25
- **Criterios:** CA-29, CA-30, CA-53, CA-56, CA-57
- **Alcance:** `apps/web/src/hooks.server.ts`, `apps/web/vite.config.ts` (solo `csp`), `apps/web/src/lib/server/csp.ts`, `apps/web/src/lib/server/csp.test.ts`, `apps/web/src/lib/api-client/**`, `apps/web/src/lib/session/**`, `apps/web/src/lib/components/admin/turnstile/**`, `apps/web/src/lib/components/admin/toaster/**`, `apps/web/src/routes/+layout.ts` (pasa de T01 a T03: con `csr = false` y sin rutas CSR, Kit no genera el manifiesto que exige `deploy-http.test.mjs`), `apps/web/src/routes/admin/+layout.ts`, `apps/web/src/routes/admin/+layout.svelte`, `apps/web/src/routes/admin/(session)/+layout.server.ts`, `apps/web/src/routes/admin/(session)/(panel)/(gated)/+layout.server.ts`, `apps/web/src/routes/admin/login/**` (provisional), `apps/web/src/routes/admin/(session)/cuenta/contrasena/**` (provisional), `apps/web/src/routes/admin/(session)/(panel)/cuenta/**` (provisional), `apps/web/src/routes/admin/(session)/(panel)/(gated)/+page.svelte` (provisional), `packages/shared/src/ui-text/common.ts`, `packages/shared/src/ui-text/errors.ts`, `packages/shared/src/ui-text/auth.ts`.
- **Entregable:**
  - `createApi`, `call`, `fieldErrors`, `missingRequirements` y el cliente de Better Auth (plan §Cliente).
  - `nextStep()` y los layouts de guardia; `redirectTo` seguro; relectura de sesión.
  - Widget Turnstile (carga única, token por operación, reinicio, estado de error y de red) y toaster con los tokens.
  - CSP por superficie y cabeceras (plan §CSP), conservando `noindex` y la delegación actual.
  - Secciones de `/dev/ui` de Turnstile y toasts.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** `/dev/ui#t03` (toasts y Turnstile en carga, listo y error).
- **Verificación:** `pnpm --filter @fo/web test -- api-client session csp` · `pnpm --filter @fo/web test:e2e t03-` (anónimo, editor, admin, admin sin 2FA, temporal, bloqueado, sesión vencida) · `pnpm test:deploy` · VB.
- **Riesgos:** `event.fetch` interno y cookies; CSP con HMR en dev; no romper `deploy-http.test.mjs`.

## Criterios de aceptación (texto de spec.md)

- **CA-29 (C-21, C-22, C-25 · T03)** — Cliente `hc` tipado sin tipos a mano; un solo mapeador que cubre las dos envolturas, 429 sin `code`, cuerpo no JSON, red caída y las dos formas de `details`; códigos de Better Auth en español; toasts; widget Turnstile reiniciable. · Verificación: `pnpm --filter @fo/web test -- api-client session && pnpm --filter @fo/web test:e2e t03`.
- **CA-30 (C-23 · T03)** — Guardia: anónimo → `/admin/login?redirectTo=`; contraseña temporal → `/admin/cuenta/contrasena`; admin sin 2FA → `/admin/cuenta`; en ese orden (S-23); con sesión completa, `/admin/login` → `/admin`. Los 403 de gate en una petición también redirigen. · Verificación: `pnpm --filter @fo/web test:e2e t03-`.
- **CA-43** — Solo tokens de `DESIGN.md`. · `scripts/frontend/check-tokens.sh`.
- **CA-44** — axe sin violaciones (WCAG 2.2 A/AA) en todas las pantallas y sus diálogos. · `pnpm --filter @fo/web test:e2e --grep @axe`.
- **CA-53** — CSP separada para público y panel, sin `unsafe-inline` ni `unsafe-eval` en `script-src`, sin violaciones en la consola durante los E2E; `frame-ancestors 'none'`, HSTS, `nosniff`, `Referrer-Policy`, `Permissions-Policy`; panel con `no-store`. · `pnpm --filter @fo/web test:e2e --grep @csp`.
- **CA-56** — El checkpoint del implementer registra Taste Skill, Impeccable y, si hay interacción o movimiento, Emil Kowalski: procedimientos, hallazgos corregidos y descartados con motivo (`AGENTS.md` §5). El review trae su propia pasada. · Sección `## Skills` en `checkpoints/TNN.md` y `TNN-review.md` (`grep -q '^## Skills'`).
- **CA-57** — Capturas de 375px y 1280px, y de los estados de la tarjeta, en `specs/004-frontend-mvp/evidence/TNN/`. · `scripts/frontend/screenshots.sh TNN --check`.

## Instrucciones

- **Antes de escribir código**, lee completos: `apps/web/AGENTS.md` (no se carga solo), `DESIGN.md`, las filas y secciones citadas, `docs/frontend/skills.md`, `docs/frontend/herramientas.md`, `/home/dragodeidad/.agents/skills/design-taste-frontend/SKILL.md`, `/home/dragodeidad/.agents/skills/impeccable/SKILL.md` con `reference/craft-floor.md`, `reference/audit.md` y `reference/critique.md`, y `/home/dragodeidad/.agents/skills/emil-design-eng/SKILL.md`. Aplica solo lo que `docs/frontend/skills.md` marca como aplicable (sin gates, paletas, kits, `.taste-skill/` ni subagentes). Si una skill contradice `DESIGN.md` o `AGENTS.md`, ganan estos; la sugerencia queda como propuesta en el checkpoint.
- **Protocolo AGENTS.md §5** con autorrevisión y registro en `## Skills`.
- Contrato: los tipos salen del cliente `hc` y de `packages/shared`; ninguno a mano. Comprueba cada código de error contra `packages/server` y `packages/shared`, no solo contra el inventario; manda la API real. Si difieren, anótalo.
- `routes/+layout.ts` con `csr = false` y `admin/+layout.ts` con `csr = true` y `ssr = false` van en el **mismo commit** (si no, Kit no genera el manifiesto que exige `deploy-http.test.mjs`). `/dev/ui` conserva su `csr` propio (T04).
- `redirectTo`: solo rutas internas de `/admin` (ni `//`, ni `\`, ni esquemas, ni bucles al login), con pruebas de abuso.
- Nada de datos de petición ni `env` a nivel de módulo (constitución II.4, ADR-0035). Conserva `noindex`, la delegación de `/api/*` y `/media/*` y las cabeceras que ya prueba `pnpm test:deploy`. CSP sin `unsafe-inline` ni `unsafe-eval` en `script-src`, también con `vite dev`.
- Sin tokens, cookies ni cuerpos sensibles en consola, logs ni capturas.
- E2E por sesión: anónimo, editor, admin con 2FA, admin sin 2FA, temporal, bloqueado y sesión vencida, con los `storageState` y fixtures de T02 (`newContext`, `mockTurnstile`, `captureCspViolations`, `mockApi`).
- Puerto 5203 (preview 5403) con `scripts/frontend/dev.sh T03`; ciérralo al terminar. Capturas con `captureShot`. **Mira cada captura** en 375 y 1280 antes de entregar.
- Textos en `common.ts`, `errors.ts` y `auth.ts` de `ui-text`. Ningún texto de UI en el componente.
- Prohibido `apps/web/src/lib/components/ui/**`, `package.json`, `pnpm-lock.yaml`, `DESIGN.md`, `AGENTS.md`, `packages/server/**`, `packages/db/**` y el resto de `packages/shared/**`. Un hueco de la API es un **bloqueo**. El ADR-0036 lo escribe el coordinador: deja en el checkpoint las decisiones y alternativas de CSP y sesión que deba recoger.
- **Trabaja por bloques con commit y no pares entre ellos.** Avisa solo al final, en un único `hc send`; «bloqueado» únicamente si necesitas un archivo fuera de alcance, red o un permiso. Si una prueba falla, busca primero la causa en tu propio diff.
- Checkpoint: añade, no reescribas. `## Skills` debe quedar completo en el último commit (CA-56).
- Lecciones de T04: sin desborde horizontal a 375 (`scrollWidth` ≤ `clientWidth`, con prueba); objetivos ≥ 44 px medidos con desplazamiento, también fuera de pantalla; nada de `data-[variant]:text-*` que pise el peso tipográfico.
- Checkpoint al iniciar y después de cada avance verificable. Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox.
- Al terminar o bloquearte: `hc send t6g "T03 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T03.md"`.
