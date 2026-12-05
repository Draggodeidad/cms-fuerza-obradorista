# Encargo T04 — reviewer

- Feature: 004-frontend-mvp
- ID: T04 (Catálogo vivo `/dev/ui` y componentes base del panel)
- Rol: reviewer de contrato y de diseño (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `cffe32e372c3fed67c6a3ce663e2c85a294590d8`
- Rama: `feat/004-t04-dev-ui`
- HEAD a revisar: `2b42f31`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T04`
- Documentos: `spec.md` (CA-31, CA-43, CA-44, CA-56, CA-57, S-50), `plan.md` (§Protocolo de diseño en tres capas, §Propiedad), tarjeta T04, `apps/web/AGENTS.md`, `DESIGN.md`, inventario (C-13), `docs/frontend/skills.md`, y los encargos `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T04-implementer.md` y `T04-implementer-cambios.md`
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T04-review.md` y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T04/review/`. Puerto 5204 (preview 5404); ciérralos.

## Qué hacer
1. Lee completas las skills que `docs/frontend/skills.md` marca para el reviewer: `design-taste-frontend`, `impeccable` (`craft-floor`, `audit`, `critique`), `emil-design-eng` y `/home/dragodeidad/.agents/skills/review-animations/SKILL.md` con `STANDARDS.md`. Tu propia pasada, en un solo contexto y con su banner; registro en `## Skills`.
2. Corre axe (`test:e2e t04`), `check-tokens` y Vitest. La VB completa ya la corrió el coordinador en verde (23:20 CST).
3. Toma tus capturas en 375 y 1280 y compara con `DESIGN.md`: tokens, estados, jerarquía, foco, objetivos ≥ 44px, desbordes, textos.
4. Contrato: `admin/base/**` sirve de base a T05–T28 (props, textos, accesibilidad: `role`, `aria-live`, foco, encabezados configurables), nada de `/dev/ui` llega a producción, nada de producción importa `ui-text/devui`, `csr` de `/dev/ui` sobrevive a un `+layout.ts` raíz con `csr = false`, descubrimiento de `sections/t*.svelte` y anclas, pruebas que prueban lo que dicen.
5. Revisa a fondo los componentes de `ui/**` que usa el catálogo (es la primera vez que se ven todos juntos): estados error, solo lectura, deshabilitado, seleccionado, foco, hover, presionado, contraste.

## Ya visto por el coordinador (no lo repitas; confirma o amplía si hay más)
a. Los avisos (`ui/alert`) apilan el icono sobre el título en vez de a un lado. b. El catálogo usa `input type="date"` nativo (formato en inglés) en lugar de `ui/date-picker`. c. Checkbox y switch con la etiqueta encima en vez de al lado; el grupo de radio tiene una sola opción. d. `toggle-group` no muestra estado presionado y parece texto. e. Checkbox de solo lectura con borde que parece error. f. Hoja: cuerpo desalineado del encabezado y acciones en orden inverso al del diálogo. g. La columna de la tabla dice «Estados de publicación». h. Captura `catalogo` con calidad < 70 (S-50): debe partirse por sección. i. Los del checkpoint: `ui/button` `xs`/`lg` < 44px de ancho y enlace de `ui/breadcrumb` < 44px.

Clasifica con el criterio del plan: **bloqueante** (contradice `DESIGN.md`, accesibilidad, estado faltante, contrato, problema visual evidente en 375/1280) o **sugerencia**. Archivo:línea, reproducción y corrección. Termina el trabajo completo antes de avisar: `hc send t6g "T04 reviewer hecho: specs/004-frontend-mvp/checkpoints/T04-review.md"`. Sin subagentes, sin push, sin cambiar permisos.
