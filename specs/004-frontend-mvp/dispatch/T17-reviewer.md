# Encargo T17 — reviewer

- Feature: 004-frontend-mvp
- ID: T17 (P-14 Mi cuenta y alta de 2FA)
- Rol: reviewer de contrato, seguridad y diseño (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `01f29ef`
- Rama: `feat/004-t17-account`
- HEAD a revisar: `3c7d1ca`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T17`
- Documentos: tarjeta T17 y reglas en `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T17-implementer.md`, `spec.md` (CA-3, CA-43, CA-44, CA-56, CA-57), `plan.md` (§Diseño), `docs/api/auth.md`, inventario P-14, A-04, A-05 y A-09, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/skills.md`.
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T17-review.md` (escríbelo con un heredoc entre comillas, `<<'EOF'`) y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T17/review/`. Puerto 5217; ciérralo.
- **Cuenta real:** la prueba real usa `editor-2fa`. No actives 2FA en ninguna otra cuenta. Si una corrida se corta tras activarla, corre `scripts/frontend/dev-env.sh T17 --reset` antes de seguir. No imprimas `.dev.vars`, cookies, contraseñas, secretos TOTP ni códigos reales.

1. Skills del reviewer según `docs/frontend/skills.md`, un solo contexto, con banner y `## Skills`.
2. Corre Vitest, `check-tokens` y `FO_TASK=T17 pnpm --filter @fo/web test:e2e t17- t16- t05- --workers=2` (axe y alta real).
3. **Seguridad (riesgo de la tarjeta):**
   - `totpURI`, la clave y los códigos solo viven en el estado del componente: nada en URL, almacenamiento, `console`, títulos ni bitácoras de prueba;
   - se borran del estado al terminar o al abandonar;
   - abandonar y volver a empezar genera un secreto nuevo;
   - el QR se dibuja en el navegador con `uqr`, sin `{@html}` ni peticiones fuera del origen;
   - la hoja de impresión muestra solo los códigos;
   - la descarga revoca el `ObjectURL`.
4. **Contrato:**
   - pasos de A-04 con los errores `INVALID_PASSWORD`, `INVALID_CODE`, `TOTP_ALREADY_ENABLED`, 429 con `X-Retry-After` y 401 → A-07;
   - el enable sin Turnstile, y el cambio de contraseña con Turnstile nuevo por intento y `revokeOtherSessions`;
   - desactivar solo para el editor; A-05 con el admin forzado;
   - A-09 «cerrar otras sesiones» y «Cerrar sesión»;
   - textos exactos del inventario;
   - la limpieza de la prueba real (`finally` con contexto propio) y que la suite no quede rota si falla.
5. **Diseño** frente a `DESIGN.md` en 375 y 1280: «Paso n de 4» y foco al encabezado de cada paso, QR con reserva fija, códigos con `tabular-nums` sin fuente monoespaciada, objetivos ≥ 44 px, sin desborde, errores con icono.

Clasifica: **bloqueante** (contrato, seguridad, `DESIGN.md`, accesibilidad, estado faltante, problema visual evidente) o **sugerencia**, con archivo:línea, reproducción y corrección. Veredicto explícito. Termina todo antes de avisar: `hc send t6g "T17 reviewer hecho: specs/004-frontend-mvp/checkpoints/T17-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
