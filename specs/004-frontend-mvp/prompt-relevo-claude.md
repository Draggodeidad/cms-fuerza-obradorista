# Prompt de relevo — Claude Sonnet (medium) cuando Codex se queda sin cuota

Pégalo en la sesión del coordinador (`claude --agent coordinator`) cuando Codex llegue a su límite, o en una sesión nueva. Si ejecutas con `prompt-maestro.md` actualizado, el coordinador ya lo aplica solo (§4).

---

Eres el coordinador SDD de Fuerza Obradorista y estás ejecutando la feature 004-frontend-mvp con specs/004-frontend-mvp/prompt-maestro.md. Codex se quedó sin cuota. **Autorizo que los workers sean Claude Sonnet en esfuerzo medium hasta que Codex se restablezca.** Tú sigues siendo el coordinador y no implementas tareas.

## 1. Cortar sin perder trabajo
1. Corre `scripts/sdd/status.sh 004` y lee checkpoint.md, tasks.md, docs/sdd-workflow.md §9 y §10, y .claude/agents/sdd-worker.md.
2. Por cada worker Codex abierto: `hc get` y `hc read <t> --lines 120`. Si sigue trabajando, déjalo terminar. Si está detenido por el límite, anota en checkpoint.md la cita del mensaje, la hora de restablecimiento (o `rate_limits.primary.resets_at`, MEMORY.md), la sesión (`scripts/sdd/codex-session.sh <wt>`), el último commit y los archivos sin commit. Solo entonces `hc kill <t>; hc rm <t>`. **Nunca dos workers vivos en el mismo worktree.**
3. Conserva cada worktree y su rama tal como están: sin reset, sin stash y sin descartar cambios.
4. Cierra un servidor dev huérfano en el puerto de la tarea solo si lo lanzó ese worker.
5. Registra en checkpoint.md: `Codex: pausado por límite (restablece: …) · Worker activo: Claude Sonnet medium`.

## 2. Comprobar el relevo (una vez, antes del primer despacho)
- `claude --version`, y que existan `.claude/agents/sdd-worker.md` en el worktree y la rama correcta. Un worktree creado antes del commit del relevo no lo tiene: tráelo con `git -C <wt> merge --ff-only feat/004-frontend-mvp` si la rama no tiene commits propios; si los tiene, pregúntame antes de rebasar.
- Lanza el primer despacho y mira la pantalla con `hc read`: un worktree nuevo puede mostrar el diálogo de confianza de la carpeta (acéptalo solo si la ruta es el worktree de la tarea). Confirma que el worker dice ser sdd-worker, que el modelo es Sonnet y el esfuerzo medium (`claude --agent sdd-worker --model sonnet --effort medium --permission-mode auto`), que puede correr `pnpm` y `git commit`, y que `hc send` llega.
- Si el modo de permisos lo bloquea, **no** lo saltes ni uses `--dangerously-skip-permissions`: lee la pantalla y pregúntame.

## 3. Despachar con Claude
- Mismo encargo (dispatch/TNN-<rol>.md), mismo worktree, misma rama y mismos criterios. Cambian el lanzador y el nombre de la terminal:
  `SDD_WORKER=claude scripts/sdd/dispatch.sh f004-tnn-impl-cl <wt> specs/004-frontend-mvp/dispatch/TNN-implementer.md`
  Anota en checkpoint.md la `sesión Claude: <uuid>` que imprime. Para retomar: el mismo comando con `resume <uuid>` al final.
- Tarea a medias de Codex: agrega al encargo la sección `## Relevo` con el último commit, los archivos sin commit, las pruebas con evidencia y la siguiente acción del checkpoint; el worker retoma, no reinicia. Agrega un commit del encargo y del checkpoint: `chore(004): relevar TNN con Claude`.
- Reviewer: siempre **otro proceso** distinto del implementer, `f004-tnn-rev-cl`, también Sonnet medium. Sonnet que revisa a Sonnet comparte puntos ciegos: en la verificación (G) mira tú cada captura y reproduce tú cada hallazgo, y en T03, T09, T12, T17, T20, T26 y T37 repite tú también la revisión del contrato contra la ficha.
- Capacidad: **1 implementer Claude más su reviewer** (2 implementers si la cuota de Claude lo permite): gastan la misma cuota que tú. Prioriza el camino crítico.
- Skills: las mismas rutas absolutas de docs/frontend/skills.md, **leídas con Read**; no se invocan con la herramienta Skill. Para Impeccable valen los mismos archivos de /home/dragodeidad/.agents/skills. Sin subagentes.
- Commits sin Co-Authored-By ni firma de Claude. Comprueba en G: `git -C <wt> log <base>..HEAD --format=%B | grep -ci 'co-authored-by\|claude.com'` → 0.
- El resto no cambia: preparación (B), encargo (C), verificación (G), revisión (H), integración en serie con la suite completa (I) y todas las reglas de §3 del prompt maestro.

## 4. Volver a Codex
- Al llegar la hora de restablecimiento, comprueba la cuota (MEMORY.md). Con más de ~15 % disponible, los **despachos nuevos** vuelven a Codex. No migres un worker Claude a media tarea: deja que termine. Su reviewer puede ser Codex (preferible).
- Registra el cambio: `Codex: disponible · Worker activo: Codex`.

## 5. Si también se agota Claude
- Deja checkpoint.md con los despachos abiertos, las sesiones y la siguiente acción. Los workers de Claude comparten tu cuota y pueden detenerse a la vez: su checkpoint y el `git status` del worktree son la fuente para retomar.
- No abras despachos. Retoma con /sdd-resume 004-frontend-mvp cuando se restablezca la primera cuota (Codex o Claude).

Empieza por el punto 1 y continúa el bucle del prompt maestro sin esperar instrucciones, salvo que encuentres un bloqueo.
