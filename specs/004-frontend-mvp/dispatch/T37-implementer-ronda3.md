# Encargo T37 — respuesta a tu bloqueo (D3, D4 y cobertura)

- Feature: 004-frontend-mvp · ID: T37 · Rol: implementer
- Rama: `feat/004-t37-hardening`
- HEAD esperado: `c0a8aa9`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T37`
- Encargo principal: `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T37-implementer.md` (vigente)
- Coordinador: terminal `t6g`

## Decisiones del coordinador
- **D3 y D4 no son defectos de la app hasta que se demuestre lo contrario:** `Dialog.Content` usa `motion-pop` (`app.css`, `[data-starting-style]`), que anima la opacidad. Tus colores medidos (#6c6963 sobre #e8e8e7; #7f7c76 sobre #dedddc) son colores a mitad del fundido, y solo fallan 1/5 y 2/15. Corrige **tus pruebas** (están en tu alcance): antes de axe, espera a que terminen las animaciones del diálogo (p. ej. `await dialog.evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)))`) y a que no quede `data-starting-style`. Quita los `test.fixme` de D3/D4 y repite en móvil con `--repeat-each=10`. Si aún falla **en reposo**, entonces sí es defecto: vuelve a reportarlo con la medida en reposo.
- **El 500 del gate** (`t05-shell` en móvil) pasa a **T55**; no lo investigues más.
- **P1:** se queda como propuesta; no bloquea.
- **Overlay interactivo de Impeccable** sin navegador CUA: acéptalo como límite y anótalo; no es bloqueo.

## Cobertura restante (acótala, no la persigas sin fin)
1. En el checkpoint, lista **explícitamente** qué diálogos, acciones y estados no cubre tu barrido (tabla: pantalla → diálogo/estado → motivo).
2. Cubre lo barato y útil: `prefers-reduced-motion: reduce` en **todas** las rutas (no hay animaciones en curso tras cargar y abrir el primer diálogo de cada pantalla) y Escape/foco de vuelta en **todos** los diálogos que ya abre tu barrido.
3. Lo que quede fuera, con motivo, va a `evidencia.md` como límite conocido; CA-44/CA-46 se marcan «acreditado con límites» si el resto pasa.

Ritmo: sin suite completa ni Lighthouse; salidas filtradas; sin avisos intermedios. Commit, árbol limpio y `hc send t6g "T37 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T37.md"`.
