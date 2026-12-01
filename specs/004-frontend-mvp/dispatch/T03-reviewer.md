# Encargo T03 — reviewer

- Feature: 004-frontend-mvp
- ID: T03 (Capa de datos y sesión del panel, errores, toasts, Turnstile y CSP)
- Rol: reviewer de contrato, seguridad y diseño (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `4a3ee4eda78933b873100acd379d54ca110bf765`
- Rama: `feat/004-t03-session`
- HEAD a revisar: `9a99d34`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T03`
- Documentos: tarjeta T03, `spec.md` (CA-29, CA-30, CA-43, CA-44, CA-53, CA-56, CA-57, S-20…S-53), `plan.md` (§Sesión y gates, §Cliente de la API, §CSP y cabeceras, §Riesgos, §Protocolo de diseño), `docs/constitution.md`, ADR-0026 y ADR-0035, `docs/api/auth.md`, `apps/web/AGENTS.md`, `DESIGN.md`, inventario (C-21, C-22, C-23, C-25; errores, sesión, Turnstile), `docs/frontend/skills.md` y `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T03-implementer.md`
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T03-review.md` y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T03/review/`. Puertos 5203 y 5403; ciérralos.

1. Skills del reviewer según `docs/frontend/skills.md` (Taste Skill, Impeccable, `emil-design-eng` y `review-animations`), un solo contexto, con banner y `## Skills`.
2. Corre Vitest, `check-tokens`, `test:e2e t03-` y `pnpm test:deploy`. La suite completa la corrió el coordinador en verde (10:46 CST); el filtro `@csp` necesita `FO_TASK=T03`.
3. **Contrato:** compara `call`, `fieldErrors`, `missingRequirements` y los códigos con `packages/server` y `packages/shared` reales (todas las formas de `details`, envolturas, 429, 204 sin cuerpo, cuerpo no JSON con 200). ¿`createAuth` (que devuelve `{ data, error }`) pasa por el mismo mapeador o queda sin camino? ¿Los tipos salen de `hc`? ¿La pueden usar T05–T28 sin cambiarla?
4. **Seguridad:** CSP real en desarrollo **y** en `vite preview` (`/`, `/admin/login`, `/admin`, 404 y error): nonces, violaciones, `script-src` sin `unsafe-*`, `style-src`, estilos que inyectan Bits UI y sonner, embeds, respuestas sin CSP (redirecciones, `__data.json`), cabeceras duplicadas o perdidas, caché. `redirectTo` con abuso (doble codificación, tabuladores, mayúsculas, `@`, unicode). Datos de petición o `env` a nivel de módulo. Cookies y `event.fetch`. Fallo de la API al leer sesión.
5. **Turnstile:** doble montaje, desmontar durante la carga, caducidad, error, token de un solo uso, reintento tras fallo de red, tiempo agotado, idioma.

## Ya visto por el coordinador (no lo repitas; amplía si hay más)
a. `(session)/+layout.server.ts` usa `url`, que el plan prohíbe: se repite en cada navegación. b. La prueba del gate emite el evento a mano; no hay 403 de gate ni 401 reales en una petición, ni el orden contraseña → 2FA en navegador. c. Ninguna prueba de navegador mira las cabeceras (pública frente a panel) ni la CSP del build; `captureCspViolations` solo corre en `/dev/ui`. d. `connect-src` con `challenges.cloudflare.com` y `/dev/ui` como panel también en producción no están en el plan. e. `key in authText` acepta claves de interfaz y heredadas; los textos de demostración viajan en `authText`. f. Botones nativos en vez de `ui/button`, error de Turnstile sin icono, título pegado al texto anterior, un solo tipo de aviso en el catálogo y en las capturas. g. `## Skills` sin tabla y cabecera del checkpoint en «en-curso».

Clasifica: **bloqueante** (contrato, seguridad con CA, `DESIGN.md`, accesibilidad, estado faltante) o **sugerencia**, con archivo:línea, reproducción y corrección. Veredicto explícito. Termina todo antes de avisar: `hc send t6g "T03 reviewer hecho: specs/004-frontend-mvp/checkpoints/T03-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos, sin imprimir `.dev.vars`.
