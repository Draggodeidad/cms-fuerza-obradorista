# Encargo T60 — cambios de la revisión (implementer Codex)

- Feature: 004-frontend-mvp · ID: T60 · Rol: implementer (la primera ronda la hizo Antigravity; continúas tú sobre su rama)
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Rama: `feat/004-t60-dev-cold-start` · HEAD esperado: `98d1d2b`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T60`
- Contexto: tarjeta T60 en `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/tasks.md`, `specs/004-frontend-mvp/handoff/agy-T60.md` (causa y traza), `checkpoints/T60.md`, revisión `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/checkpoints/T60-review.md` (en tu worktree hay una copia sin seguimiento: **no la incluyas en tus commits**).
- Alcance: solo `scripts/frontend/check-cold-start.mjs` y `specs/004-frontend-mvp/checkpoints/T60.md`. `vite.config.ts` no se toca.
- **Ritmo de cuota:** sin suite completa; salidas filtradas; sin avisos intermedios.
- Coordinador: terminal `t6g`

El coordinador verificó la revisión. Corrige en `check-cold-start.mjs`:
1. **B1 (puerto ocupado → falso positivo):** antes de arrancar, falla si el puerto ya está ocupado; durante la espera, falla si el hijo terminó; da por listo el servidor solo cuando su propio log muestre la línea de listo de Vite (o equivalente propia del proceso hijo), no solo porque el puerto acepte conexiones.
2. **B2 (diagnóstico y limpieza):** ante un fallo, imprime solo las líneas que coincidan con las firmas buscadas (con un contexto corto) y nunca el log completo; usa `process.exitCode` en lugar de `process.exit()` para que el `finally` cierre el servidor y borre el temporal.
3. **Señales:** maneja SIGINT/SIGTERM para matar el grupo de procesos y salir; al final comprueba que el puerto quedó libre.
4. **Señal determinista (nuevo):** además de los 500, el intento falla si el log del servidor contiene `Failed to run dependency scan`, `[TSCONFIG_ERROR]` u `optimized dependencies changed. reloading`. Así, el antes y el después se pueden comprobar aunque la carrera del 500 no se dispare.

Verificación:
- Con la base de `vite.config.ts` (restaurada después; `git diff --exit-code` limpio): `node scripts/frontend/check-cold-start.mjs T60 --attempts=2` **debe fallar** por la señal determinista.
- Con HEAD: `--attempts=3` pasa.
- Puerto ocupado por un servidor ajeno en el puerto de `T99`: falla con un mensaje claro.
- `pnpm lint`, `pnpm typecheck`.

Commits acotados, sin push y sin `Co-authored-by`. Anota en el checkpoint T60 la ronda 2 con comandos y horas. Al terminar: `hc send t6g "T60 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T60.md"`.
