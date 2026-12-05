# Encargo T37 — reviewer

- Feature: 004-frontend-mvp
- ID: T37 (Endurecimiento del frontend)
- Rol: reviewer (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `d2029ae`
- Rama: `feat/004-t37-hardening`
- HEAD a revisar: `dc3f4e7`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T37`
- Documentos: encargos `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T37-implementer*.md`, `spec.md` (CA-43…CA-57), `checkpoints/T37.md`, `docs/frontend/evidencia.md`, `apps/web/AGENTS.md`.
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T37-review.md` (heredoc entre comillas). Puerto 5237; ciérralo. Sin commits.

**Ritmo de cuota:** sin suite completa ni Lighthouse ni clon limpio (ya están medidos). Corre solo `FO_TASK=T37 pnpm --filter @fo/web test:e2e critical/ t37- --workers=3` una vez. Filtra las salidas.

1. **Las pruebas prueban lo que dicen:** en `e2e/critical/**` y `t37-*`, ¿las aserciones fallarían si la app se rompe (no solo `toBeVisible` de cualquier cosa)? ¿Limpian sus datos? ¿Localizadores frágiles (`.first()`, orden, textos genéricos), esperas fijas, puertos fijos? ¿La espera de animaciones antes de axe está bien hecha (no oculta un contraste malo en reposo)? Comprueba 2–3 aserciones rompiéndolas a propósito de forma temporal (restaura con `git diff --exit-code`).
2. **`evidencia.md`:** cada CA-43…CA-57 tiene comando, resultado y hora reales y coherentes con el checkpoint; los límites declarados son honestos (no marca «acreditado» lo que no probó).
3. `test.fixme` solo para D5/D6 (abiertos en T56), con referencia al defecto.
4. Capturas de `evidence/T37/`: muestra de 6 (públicas y panel, 375 y 1280).

Clasifica: **bloqueante** o **sugerencia**, con archivo:línea, reproducción y corrección; distingue lo reproducido de lo deducido. Veredicto explícito. Al terminar: `hc send t6g "T37 reviewer hecho: specs/004-frontend-mvp/checkpoints/T37-review.md"`. Sin subagentes, sin push, sin cambiar permisos.
