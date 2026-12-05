# Encargo T15 — reviewer

- Feature: 004-frontend-mvp
- ID: T15 (P-01 Inicio de sesión y desafío 2FA)
- Rol: reviewer de contrato y de diseño (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `f041e47`
- Rama: `feat/004-t15-login`
- HEAD a revisar: `955d4d8`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T15`
- Documentos: tarjeta T15, `spec.md` (CA-1, CA-43, CA-44, CA-56, CA-57), `plan.md` (§Sesión y gates, §Diseño), ADR-0026, ADR-0036, `docs/api/auth.md`, `apps/web/AGENTS.md`, `DESIGN.md` (formularios, botones, campos), inventario (P-01, A-01, A-02, A-03, A-06; secciones normativas de sesión, errores y Turnstile), `docs/frontend/skills.md` y `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T15-implementer.md`
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T15-review.md` (escríbelo con un heredoc entre comillas, `<<'EOF'`, para no perder el código) y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T15/review/` (esa ruta exacta). Puerto 5215; ciérralo.

1. Skills del reviewer según `docs/frontend/skills.md`, un solo contexto, con banner y `## Skills`.
2. Corre Vitest, `check-tokens` y `FO_TASK=T15 pnpm --filter @fo/web test:e2e t15- t03-` (axe). La VB la corrió el coordinador.
3. **Contrato:** compara con la ficha y `docs/api/auth.md` campo por campo: endpoints, cuerpo, cabeceras (`x-captcha-response` nuevo por intento), errores por `code`, 401/403/429, redirecciones con `nextStep()`, y qué pasa al recargar o con la sesión ya iniciada. Turnstile: reinicio tras cada error, fallo del widget, expiración. Seguridad: nada sensible en URL, consola o almacenamiento; `autocomplete` correcto.
4. **Diseño** frente a `DESIGN.md` en 375 y 1280: jerarquía, ritmo vertical, campos, mensajes, foco, teclado y lector de pantalla.

## Ya visto por el coordinador (no lo repitas; amplía si hay más)
a. «Mostrar contraseña» es un botón de texto con borde, más alto que el campo y en dos líneas a 375 (63 px frente a 44): no se alinea. b. Hueco grande entre la descripción y el primer campo en el estado inicial (espacio reservado para el error) y otro de ~150 px bajo «Verificación lista.» (espacio del widget): el formulario se ve vacío. c. El botón «Entrar» desactivado durante el 429 se ve rosa pálido; revisa el contraste del estado desactivado y que la cuenta atrás se anuncie. d. En TOTP, «Verificar» desactivado con el campo vacío: confirma que encaja con el envío automático y que no esconde por qué no se puede pulsar.

Clasifica: **bloqueante** (contrato, seguridad, `DESIGN.md`, accesibilidad, estado faltante, problema visual evidente) o **sugerencia**, con archivo:línea, reproducción y corrección. Veredicto explícito. Termina todo antes de avisar: `hc send t6g "T15 reviewer hecho: specs/004-frontend-mvp/checkpoints/T15-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
