# Encargo T11 — reviewer, segunda ronda

- Feature: 004-frontend-mvp
- ID: T11 (Selector de imagen, texto alternativo y contenido por actualizar)
- Rol: reviewer de contrato y de diseño (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `fd6e555` · primera revisión sobre `09d2050`
- Rama: `feat/004-t11-media-picker`
- HEAD a revisar: `43e1773`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T11`
- Documentos: la primera revisión `specs/004-frontend-mvp/checkpoints/T11-review.md` (7 bloqueantes), `specs/004-frontend-mvp/dispatch/T11-implementer-cambios.md`, el checkpoint `specs/004-frontend-mvp/checkpoints/T11.md`, tarjeta T11, `spec.md` (CA-38, CA-43, CA-44, CA-56, CA-57), `docs/api/media.md`, `docs/api/posts.md` (`rerender`), `docs/api/settings.md`, `apps/web/AGENTS.md`, `DESIGN.md` y `docs/frontend/skills.md`.
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T11-review.md`; **añade** al final una sección `## Segunda revisión — <fecha de scripts/sdd/now.sh>` sin borrar la primera (heredoc entre comillas, `<<'EOF'`). Capturas propias sin commit en `specs/004-frontend-mvp/evidence/T11/review-2/`. Puerto 5211; ciérralo.

1. Skills del reviewer según `docs/frontend/skills.md`, un solo contexto, con banner y `## Skills`.
2. Revisa `09d2050..HEAD`: el diff debe caer en el alcance de T11 (`media-picker/**`, `ui-text/media.ts`, E2E `t11-`, capturas, `/dev/ui`).
3. Para cada uno de los 7 bloqueantes de la primera revisión: **resuelto** o **no resuelto**, con la reproducción que usaste (prueba, captura o lectura de código con archivo:línea). No basta con que exista una prueba: comprueba que la prueba fallaría sin la corrección.
4. Corre Vitest, `check-tokens` y `FO_TASK=T11 pnpm --filter @fo/web test:e2e t11-` (axe) con `--workers=4`.
5. **Prueba intermitente.** «editor ve aviso para solicitar actualización del sitio» (`apps/web/e2e/t11-picker.e2e.ts:201`) falló al coordinador en la primera corrida con servidor en frío (escritorio en 1,1 s y móvil por tiempo) y luego pasó 26/26 y 78/78. Lee la prueba y el componente y busca la causa: carrera entre hidratación y clic, espera sin condición, estado compartido entre pruebas (datos sembrados, sesión, `staleContent` de otra prueba), orden de proyectos. Si encuentras la causa, es bloqueante con la corrección concreta; si no, deja la hipótesis más probable y cómo reproducirla (`--repeat-each`, servidor en frío reiniciando `preview`).
6. Diseño frente a `DESIGN.md` en 375 y 1280 con las capturas nuevas: ancho del diálogo y columnas, selección visible, acción de edición, pestañas con flechas, huecos, rango y total en la paginación, nombres accesibles. Nada nuevo que rompa lo anterior.

Clasifica: **bloqueante** o **sugerencia**, con archivo:línea, reproducción y corrección. Veredicto explícito (aprobada o cambios). Termina todo antes de avisar: `hc send t6g "T11 reviewer-2 hecho: specs/004-frontend-mvp/checkpoints/T11-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.

## Nota del coordinador
- La suite completa de T11 falla en `t06-public.e2e.ts:101` (alineación de tarjetas en móvil) porque la rama es anterior al arreglo T40 (`1cdc7b8`), ya integrado. No es un hallazgo de T11.
