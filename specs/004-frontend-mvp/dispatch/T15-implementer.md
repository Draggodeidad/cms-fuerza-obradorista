# Encargo T15 — implementer

- Feature: 004-frontend-mvp
- ID: T15 (P-01 Inicio de sesión y desafío 2FA)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `BASE_PENDIENTE`
- Rama: `feat/004-t15-login`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T15`
- Documentos (solo lectura): `specs/004-frontend-mvp/spec.md`, `plan.md` (§Diseño, §Pruebas, §Protocolo de diseño en tres capas, §Propiedad de archivos), tarjeta T15 (abajo), `docs/constitution.md`, `docs/adr/0026*.md`, `docs/adr/0036*.md`, `docs/api/**`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/inventario-pantallas.md` (P-01 completa, A-01, A-02, A-03 y A-06; secciones normativas de sesión, errores y Turnstile; `docs/api/auth.md`), `docs/frontend/skills.md`, `docs/frontend/herramientas.md`
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - `apps/web/src/routes/admin/login/**`
  - `apps/web/src/lib/components/admin/login-form/**`
  - `packages/shared/src/ui-text/login.ts`
  - `apps/web/e2e/t15-*.e2e.ts`
  - `apps/web/e2e/shots/t15.shots.ts`
  - `apps/web/src/routes/dev/ui/sections/t15-*.svelte`
  - `specs/004-frontend-mvp/evidence/T15/**`
  - `specs/004-frontend-mvp/checkpoints/T15.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T15`
  - `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T15 pnpm --filter @fo/web test:e2e t15- && scripts/frontend/screenshots.sh T15 && scripts/frontend/screenshots.sh T15 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T15.md`
  - `FO_TASK=T15 pnpm --filter @fo/web test:e2e` (suite completa, una vez al final) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T15.md` (plantilla `specs/_templates/checkpoint-worker.md`, más `## Skills`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

#### T15 — P-01 Inicio de sesión y desafío 2FA
- **Objetivo:** entrar al panel con correo, contraseña, Turnstile y segundo factor.
- **Rama:** `feat/004-t15-login` · **Tanda:** 3 · **Tamaño:** M · **Puerto:** 5215 (`preview` 5415)
- **Depende de:** T03, T04
- **Inventario:** P-01, A-01, A-02, A-03, A-06
- **Criterios:** CA-1, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/admin/login/**`, `apps/web/src/lib/components/admin/login-form/**`, `packages/shared/src/ui-text/login.ts`.
- **Entregable:**
  - Pantalla de login, desafío TOTP, código de respaldo y cuenta bloqueada en la misma ruta; `redirectTo`.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** inicial, cargando, credenciales inválidas, Turnstile fallido, 429 con cuenta atrás, TOTP, código inválido, respaldo, desafío vencido, bloqueada.
- **Verificación:** VB con `t15`/`T15`.
- **Riesgos:** Reinicio de Turnstile; gestores de contraseñas; no revelar qué campo falló.

## Criterios de aceptación (texto de spec.md)

- **CA-1 (P-01, A-01, A-02, A-03, A-06 · T15)** — Login con Turnstile (token nuevo por intento en `x-captcha-response`; se reinicia tras cada error). `twoFactorRedirect` abre el desafío TOTP (6 dígitos, `one-time-code`, envío automático) con alternativa de código de respaldo y sin `trustDevice`. Ruteo posterior por `nextStep()` (S-23). Errores traducidos por `code`; 429 desactiva el botón `X-Retry-After` segundos; `BANNED_USER` muestra la cuenta bloqueada. `redirectTo` solo acepta rutas internas `/admin…`. · Verificación: VB con `t15`.
- **CA-43** — Solo tokens de `DESIGN.md`. · `scripts/frontend/check-tokens.sh`.
- **CA-44** — axe sin violaciones (WCAG 2.2 A/AA) en todas las pantallas y sus diálogos. · `pnpm --filter @fo/web test:e2e --grep @axe`.
- **CA-56** — El checkpoint del implementer registra Taste Skill, Impeccable y, si hay interacción o movimiento, Emil Kowalski: procedimientos, hallazgos corregidos y descartados con motivo (`AGENTS.md` §5). El review trae su propia pasada. · Sección `## Skills` en `checkpoints/TNN.md` y `TNN-review.md` (`grep -q '^## Skills'`).
- **CA-57** — Capturas de 375px y 1280px, y de los estados de la tarjeta, en `specs/004-frontend-mvp/evidence/TNN/`. · `scripts/frontend/screenshots.sh TNN --check`.

## Instrucciones

- **Antes de escribir código**, lee completos: `apps/web/AGENTS.md` (no se carga solo), `DESIGN.md`, las secciones citadas, `docs/frontend/skills.md`, `docs/frontend/herramientas.md`, `/home/dragodeidad/.agents/skills/design-taste-frontend/SKILL.md`, `/home/dragodeidad/.agents/skills/impeccable/SKILL.md` con `reference/craft-floor.md`, `reference/audit.md` y `reference/critique.md`, y `/home/dragodeidad/.agents/skills/emil-design-eng/SKILL.md`. Aplica solo lo que `docs/frontend/skills.md` marca como aplicable (sin gates, paletas, kits, `.taste-skill/` ni subagentes). Si una skill contradice `DESIGN.md` o `AGENTS.md`, ganan estos; la sugerencia queda como propuesta en el checkpoint.
- **Protocolo AGENTS.md §5** con autorrevisión y registro en `## Skills`.
- Usa el cliente oficial con `callAuth` y el widget Turnstile de T03 sin modificarlos: token **nuevo** por intento en `x-captcha-response`, `reset()` tras cada error. Mensajes por código con `authErrorText`; no revelar qué campo falló.
- Desafío TOTP con `ui/input` (`inputmode="numeric"`, `autocomplete="one-time-code"`, 6 dígitos, envío automático) — **no** el PIN de Bits UI (ADR-0036). Código de respaldo, desafío vencido (`INVALID_TWO_FACTOR_COOKIE`), cuenta bloqueada, 429 con cuenta atrás desde `X-Retry-After`, red caída.
- Tras entrar: `nextStep()` y `safeRedirectTo()` de T03, sin lógica nueva de destino. Gestores de contraseñas: `autocomplete` correcto, etiquetas reales, `name` estables.
- E2E con las cuentas de demostración de T02 y `mockTurnstile`; los códigos de Better Auth contra el servidor real cuando se pueda y con `mockApi` para 429 y bloqueada. `t03-session.e2e.ts` debe seguir en verde.
- Reutiliza `ui/**` (T01), `admin/base/**` (T04) y lo de T03 sin modificarlos. Textos en el módulo `ui-text` de la tarea; los de demostración, en una exportación aparte que solo importa la sección de `/dev/ui`. Ningún texto de UI en el componente.
- Sin desborde horizontal a 375 (`scrollWidth` ≤ `clientWidth`, con prueba); objetivos ≥ 44 px medidos con desplazamiento; separación `gap-*` entre contenido y botones; nada que aparezca (carga, error) desplaza lo que el usuario está tocando; estados de error con icono.
- Puerto 5215 (preview 5415) con `scripts/frontend/dev.sh T15`; ciérralo al terminar. Capturas con `captureShot`. **Mira cada captura** en 375 y 1280 antes de entregar.
- **Trabaja por bloques con commit y no pares entre ellos.** Avisa solo al final; «bloqueado» únicamente si necesitas un archivo fuera de alcance, red o un permiso. Si una prueba falla, busca primero la causa en tu propio diff.
- Checkpoint al iniciar y después de cada avance: añade, no reescribas; `## Skills` con tabla completa en el último commit.
- Prohibido `package.json`, `pnpm-lock.yaml`, `DESIGN.md`, `AGENTS.md`, `packages/server/**`, `packages/db/**` y el resto de `packages/shared/**`. Un hueco de la API es un **bloqueo**.
- Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox. No imprimas `.dev.vars` ni cookies.
- Al terminar o bloquearte: `hc send t6g "T15 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T15.md"`.
