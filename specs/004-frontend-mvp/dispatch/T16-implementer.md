# Encargo T16 — implementer

- Feature: 004-frontend-mvp
- ID: T16 (P-15 Cambio obligatorio de contraseña)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `BASE_PENDIENTE`
- Rama: `feat/004-t16-forced-password`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T16`
- Documentos (solo lectura): `specs/004-frontend-mvp/spec.md`, `plan.md` (§Diseño, §Pruebas, §Protocolo de diseño en tres capas, §Propiedad de archivos), tarjeta T16 (abajo), `docs/constitution.md`, `docs/adr/0026*.md`, `docs/adr/0036*.md`, `docs/api/**`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/inventario-pantallas.md` (P-15 completa y A-08; secciones normativas de sesión, contraseñas y Turnstile; `docs/api/auth.md`), `docs/frontend/skills.md`, `docs/frontend/herramientas.md`
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - `apps/web/src/routes/admin/(session)/cuenta/contrasena/**`
  - `apps/web/src/lib/components/admin/password-form/**`
  - `packages/shared/src/ui-text/password.ts`
  - `apps/web/e2e/t16-*.e2e.ts`
  - `apps/web/e2e/shots/t16.shots.ts`
  - `apps/web/src/routes/dev/ui/sections/t16-*.svelte`
  - `specs/004-frontend-mvp/evidence/T16/**`
  - `specs/004-frontend-mvp/checkpoints/T16.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T16`
  - `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T16 pnpm --filter @fo/web test:e2e t16- && scripts/frontend/screenshots.sh T16 && scripts/frontend/screenshots.sh T16 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T16.md`
  - `FO_TASK=T16 pnpm --filter @fo/web test:e2e` (suite completa, una vez al final) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T16.md` (plantilla `specs/_templates/checkpoint-worker.md`, más `## Skills`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

#### T16 — P-15 Cambio obligatorio de contraseña
- **Objetivo:** sustituir la contraseña temporal.
- **Rama:** `feat/004-t16-forced-password` · **Tanda:** 3 · **Tamaño:** S · **Puerto:** 5216 (`preview` 5416)
- **Depende de:** T03, T04
- **Inventario:** P-15, A-08
- **Criterios:** CA-2, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/admin/(session)/cuenta/contrasena/**`, `apps/web/src/lib/components/admin/password-form/**`, `packages/shared/src/ui-text/password.ts`.
- **Entregable:**
  - Pantalla mínima y `PasswordForm` reutilizable (lo usa T17): actual, nueva con medidor, confirmación y Turnstile.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** inicial, errores de campo, contraseña actual incorrecta, éxito.
- **Verificación:** VB con `t16`/`T16`.
- **Riesgos:** Orden de gates (S-23); Turnstile de un solo uso.

## Criterios de aceptación (texto de spec.md)

- **CA-2 (P-15, A-08 · T16)** — `/admin/cuenta/contrasena`: formulario con `revokeOtherSessions: true`, Turnstile, confirmación solo en cliente, única salida «Cerrar sesión». Al terminar sigue a 2FA (admin sin 2FA) o a `/admin`. Un usuario sin `mustChangePassword` es redirigido. · Verificación: VB con `t16`.
- **CA-43** — Solo tokens de `DESIGN.md`. · `scripts/frontend/check-tokens.sh`.
- **CA-44** — axe sin violaciones (WCAG 2.2 A/AA) en todas las pantallas y sus diálogos. · `pnpm --filter @fo/web test:e2e --grep @axe`.
- **CA-56** — El checkpoint del implementer registra Taste Skill, Impeccable y, si hay interacción o movimiento, Emil Kowalski: procedimientos, hallazgos corregidos y descartados con motivo (`AGENTS.md` §5). El review trae su propia pasada. · Sección `## Skills` en `checkpoints/TNN.md` y `TNN-review.md` (`grep -q '^## Skills'`).
- **CA-57** — Capturas de 375px y 1280px, y de los estados de la tarjeta, en `specs/004-frontend-mvp/evidence/TNN/`. · `scripts/frontend/screenshots.sh TNN --check`.

## Instrucciones

- **Antes de escribir código**, lee completos: `apps/web/AGENTS.md` (no se carga solo), `DESIGN.md`, las secciones citadas, `docs/frontend/skills.md`, `docs/frontend/herramientas.md`, `/home/dragodeidad/.agents/skills/design-taste-frontend/SKILL.md`, `/home/dragodeidad/.agents/skills/impeccable/SKILL.md` con `reference/craft-floor.md`, `reference/audit.md` y `reference/critique.md`, y `/home/dragodeidad/.agents/skills/emil-design-eng/SKILL.md`. Aplica solo lo que `docs/frontend/skills.md` marca como aplicable (sin gates, paletas, kits, `.taste-skill/` ni subagentes). Si una skill contradice `DESIGN.md` o `AGENTS.md`, ganan estos; la sugerencia queda como propuesta en el checkpoint.
- **Protocolo AGENTS.md §5** con autorrevisión y registro en `## Skills`.
- `PasswordForm` reutilizable por T17 (props, eventos y textos documentados en la cabecera del componente). Actual, nueva con medidor (sin dependencia nueva; reglas reales de longitud de Better Auth en `packages/server`), confirmación y Turnstile de T03 con token nuevo por intento.
- Llamada con `callAuth` (`change-password`), errores por código (`INVALID_PASSWORD`, `PASSWORD_TOO_SHORT`, `PASSWORD_TOO_LONG`, 429, red). Tras el éxito se relee la sesión y se sigue `nextStep()` (S-23: después viene 2FA si es admin).
- Conserva la guardia de T03 en `+page.server.ts` (quien no la necesita es redirigido) y sus pruebas en `t03-session.e2e.ts`. `autocomplete="current-password"`/`"new-password"`, mostrar/ocultar con nombre accesible.
- E2E con la cuenta temporal de demostración: al terminar, restáurala para no romper otras pruebas (o usa `dev-env.sh T16 --reset` antes de la suite completa) y anótalo.
- Reutiliza `ui/**` (T01), `admin/base/**` (T04) y lo de T03 sin modificarlos. Textos en el módulo `ui-text` de la tarea; los de demostración, en una exportación aparte que solo importa la sección de `/dev/ui`. Ningún texto de UI en el componente.
- Sin desborde horizontal a 375 (`scrollWidth` ≤ `clientWidth`, con prueba); objetivos ≥ 44 px medidos con desplazamiento; separación `gap-*` entre contenido y botones; nada que aparezca (carga, error) desplaza lo que el usuario está tocando; estados de error con icono.
- Puerto 5216 (preview 5416) con `scripts/frontend/dev.sh T16`; ciérralo al terminar. Capturas con `captureShot`. **Mira cada captura** en 375 y 1280 antes de entregar.
- **Trabaja por bloques con commit y no pares entre ellos.** Avisa solo al final; «bloqueado» únicamente si necesitas un archivo fuera de alcance, red o un permiso. Si una prueba falla, busca primero la causa en tu propio diff.
- Checkpoint al iniciar y después de cada avance: añade, no reescribas; `## Skills` con tabla completa en el último commit.
- Prohibido `package.json`, `pnpm-lock.yaml`, `DESIGN.md`, `AGENTS.md`, `packages/server/**`, `packages/db/**` y el resto de `packages/shared/**`. Un hueco de la API es un **bloqueo**.
- Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox. No imprimas `.dev.vars` ni cookies.
- Al terminar o bloquearte: `hc send t6g "T16 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T16.md"`.
