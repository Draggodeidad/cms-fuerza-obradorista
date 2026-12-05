# Encargo T16 — reviewer

- Feature: 004-frontend-mvp
- ID: T16 (P-15 Cambio obligatorio de contraseña)
- Rol: reviewer de contrato y de diseño (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `f041e47`
- Rama: `feat/004-t16-forced-password`
- HEAD a revisar: `5b165a3`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T16`
- Documentos: tarjeta T16, `spec.md` (CA-2, CA-43, CA-44, CA-56, CA-57), `plan.md` (§Sesión y gates, §Diseño), ADR-0026, ADR-0036, `docs/api/auth.md`, `apps/web/AGENTS.md`, `DESIGN.md` (formularios, botones, campos), inventario (P-15, A-08; secciones normativas de sesión, errores y Turnstile), `docs/frontend/skills.md` y `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T16-implementer.md`
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T16-review.md` (escríbelo con un heredoc entre comillas, `<<'EOF'`, para no perder el código) y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T16/review/` (esa ruta exacta). Puerto 5216; ciérralo.

1. Skills del reviewer según `docs/frontend/skills.md`, un solo contexto, con banner y `## Skills`.
2. Corre Vitest, `check-tokens` y `FO_TASK=T16 pnpm --filter @fo/web test:e2e t16- t03-` (axe). La VB la corrió el coordinador.
3. **Contrato:** compara con la ficha y `docs/api/auth.md` campo por campo: endpoints, cuerpo, cabeceras (`x-captcha-response` nuevo por intento), errores por `code`, 401/403/429, redirecciones con `nextStep()`, y qué pasa al recargar o con la sesión ya iniciada. Turnstile: reinicio tras cada error, fallo del widget, expiración. Seguridad: nada sensible en URL, consola o almacenamiento; `autocomplete` correcto.
4. **Diseño** frente a `DESIGN.md` en 375 y 1280: jerarquía, ritmo vertical, campos, mensajes, foco, teclado y lector de pantalla.

## Ya visto por el coordinador (no lo repitas; amplía si hay más)
a. El medidor de fortaleza vacío es una barra gris sólida a todo lo ancho (parece llena); con texto nada lo explica. b. Huecos de ~70 px entre campos aunque no haya error (espacio reservado), y ~100 px alrededor de «Verificación lista.»: el ritmo vertical no es el de `DESIGN.md`. c. Tres botones «Mostrar contraseña» de texto junto a cada campo; compáralo con T15 (mismo patrón) y con lo que pide `DESIGN.md` para campos de contraseña. d. La pantalla va sin tarjeta ni marca, a diferencia del login (T15); decide si es coherente con `DESIGN.md` para pantallas fuera del marco del panel. e. La captura `exito` muestra el panel provisional sin marco (la base es anterior a T05): no es defecto de T16.

Clasifica: **bloqueante** (contrato, seguridad, `DESIGN.md`, accesibilidad, estado faltante, problema visual evidente) o **sugerencia**, con archivo:línea, reproducción y corrección. Veredicto explícito. Termina todo antes de avisar: `hc send t6g "T16 reviewer hecho: specs/004-frontend-mvp/checkpoints/T16-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
