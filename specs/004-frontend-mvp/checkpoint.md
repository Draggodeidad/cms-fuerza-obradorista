# 004 — Checkpoint del coordinador

## Estado actual
- Actualizado: 2026-11-30 00:15 CST (America/Mexico_City)
- Fase: tasks (planeación completa; sin despachos)
- Rama de integración: `feat/004-frontend-mvp` · Sale de: `main` @ `f8b2bf7` · Commit base: `docs(004): planear frontend MVP` (`git log --format=%h -1 --grep='docs(004): planear frontend MVP'`)
- Coordinador: terminal `t67` · sesión Claude `fuerza-obradorista-8d` · Concord `FO-frontend-mvp-planning`
- Despachos abiertos: ninguno
- Codex: disponible (codex-cli 0.169.0)
- Bloqueo: ninguno
- **Siguiente acción:** en una sesión nueva, pegar `specs/004-frontend-mvp/prompt-maestro.md` en `claude --agent coordinator` y despachar **T01** (primera del camino crítico): `scripts/sdd/new-worktree.sh 004-frontend-mvp T01 tokens`, encargo `dispatch/T01-implementer.md` y `scripts/sdd/dispatch.sh f004-t01-impl …`. En paralelo cabe TA1 (`list-categories`).

## Registro (más reciente arriba)

### 2026-11-30 00:20 CST (America/Mexico_City) — relevo con Claude autorizado
- Petición del usuario: sin cuota de Codex, seguir con Claude Sonnet medium. `prompt-relevo-claude.md`, `.claude/agents/sdd-worker.md`, `SDD_WORKER=claude` en `dispatch.sh`, `docs/sdd-workflow.md` §9 y prompt maestro §4.
- Prueba en Herdr no hecha en esta sesión (permisos): primer paso del relevo.

### 2026-11-30 00:15 CST (America/Mexico_City) — planeación
- **Base:** la API (001), el despliegue (002) y el rendimiento (003) están en `main`; `main` = `origin/main` = `f8b2bf7`. Árbol limpio salvo `DESIGN.md` y `apps/web/AGENTS.md`, los archivos de diseño sin rastrear, que entran en el commit de planeación porque los worktrees los necesitan.
- **Número:** el encargo decía 002, ya ocupado. Decisión del usuario: `004-frontend-mvp`.
- **Sesiones:** otra sesión (Concord `FO-004-PLAN`, `claude-code:50a3fc61`) había registrado la misma planeación sin escribir nada. Decisión del usuario: planea esta sesión. La otra confirmó que no escribiría hasta la decisión; el segundo aviso (decisión tomada) no consta como leído.
- **Decisiones del usuario (AskUserQuestion):** TA1 aprobada (S-31); destacada se quita en el frontend (S-32); `robots.txt` permite solo bots de vista previa (S-33); `og:image` = portada completa (S-34). El resto de las preguntas del inventario se decidió con el Anexo B.
- **Skills:** las tres existen y Codex las ve en un worktree (`codex debug prompt-input`). Impeccable pide `PRODUCT.md` (T02). Detalle en `docs/frontend/skills.md`.
- **Herramientas:** faltan Playwright 1.65.1 (Chromium 1255), axe y Lighthouse: T01 y T02.
- **PROYECTO.md §10.1** corregido (categorías: solo `GET` y `PATCH`, pregunta 22).
- Capturas, axe y Lighthouse no se corrieron: no hay frontend todavía.

## Validación del plan
Comprobado el 2026-11-30 (CST). Los puntos 1, 2, 3 y 5 se verificaron con un script sobre los datos de `tasks.md` (dependencias, alcances literales y criterios).

- [x] Cada ficha del inventario tiene exactamente una tarea dueña: 15 P + 9 A + 11 S + 28 C = 63 IDs, cada uno una vez (§Trazabilidad de `tasks.md`).
- [x] Cada CA tiene al menos una tarea y un comando: CA-1…CA-57 (§Criterio → tarea; comando en `spec.md` y `plan.md` §Pruebas). CA-55 suma revisión del coordinador.
- [x] Ningún archivo pertenece a dos tareas que pueden correr a la vez: 0 cruces entre pares sin relación de dependencia. Las páginas provisionales (T03, T05, T06) las reemplazan tareas que dependen de ellas.
- [x] Solo T01 (o un `fix` serial) toca `package.json` o `pnpm-lock.yaml`.
- [x] Camino crítico coherente con las dependencias (S=1, M=2, L=3; 26 puntos): T01 → T02 → T03 → T05 → T09 → T11 → T12 → T20 → T36 → T37.
- [x] Todas las tareas de UI exigen Taste Skill e Impeccable, y Emil Kowalski con interacción o movimiento. Sin UI: TA1, T02, T35 y T36.
- [x] Los supuestos que cambian la API están aprobados (TA1) o fuera del plan (recorte OG, recientes en `getHome`).
- [x] `scripts/sdd/check.sh` → OK. `scripts/sdd/status.sh 004` → lista rama y checkpoint. Sin ajustes a los scripts.
- [x] `pnpm lint` → verde con los archivos de planeación (ESLint, arquitectura y Prettier).
