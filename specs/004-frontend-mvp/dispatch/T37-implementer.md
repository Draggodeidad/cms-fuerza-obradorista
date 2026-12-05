# Encargo T37 — implementer

- Feature: 004-frontend-mvp
- ID: T37 (Endurecimiento del frontend)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `d2029ae`
- Rama: `feat/004-t37-hardening`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T37`
- Documentos (solo lectura): tarjeta (abajo), `spec.md` (CA-43…CA-57, §2.3 de `PROYECTO.md` y §16.2), `plan.md` (§Pruebas), `docs/frontend/inventario-pantallas.md`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/skills.md`, `docs/frontend/herramientas.md`, `docs/adr/0036*.md` y `docs/adr/0037*.md`, `MEMORY.md`, las pruebas existentes `apps/web/e2e/t*.e2e.ts` y sus fixtures.
- Alcance de edición (únicos archivos permitidos):
  - `apps/web/e2e/critical/**`, `apps/web/e2e/t37-*.e2e.ts`, `apps/web/e2e/shots/t37.shots.ts`
  - `docs/frontend/evidencia.md`
  - `specs/004-frontend-mvp/evidence/T37/**`, `specs/004-frontend-mvp/checkpoints/T37.md`
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T37.md` (plantilla `specs/_templates/checkpoint-worker.md`, más `## Skills` y `## Defectos para el coordinador`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

### T37 — Endurecimiento del frontend
- **Objetivo:** demostrar que el MVP cumple §2.3 de punta a punta.
- **Rama:** `feat/004-t37-hardening` · **Tanda:** 9 · **Tamaño:** L · **Puerto:** 5237 (`preview` 5437)
- **Depende de:** todas las anteriores (T01–T36 y TA1)
- **Criterios:** CA-43, CA-44, CA-45, CA-46, CA-47, CA-48, CA-49, CA-50, CA-51, CA-52, CA-53, CA-54, CA-56, CA-57
- **Alcance:** `apps/web/e2e/critical/**`, `apps/web/e2e/t37-*`, `apps/web/e2e/shots/t37.shots.ts`, `docs/frontend/evidencia.md`, `specs/004-frontend-mvp/evidence/T37/**`.
- **Entregable:**
  - E2E críticos (§16.2), axe en todas las rutas y diálogos, teclado, reduced motion, SEO, estados HTTP, CSP e INP.
  - Lighthouse y presupuesto de JS; clon limpio con instalación, migración, seed, build y E2E.
  - Auditoría y crítica de Impeccable de **todas** las pantallas juntas (consistencia), Taste y Emil.
  - Índice de evidencia `docs/frontend/evidencia.md` y tabla CA → comando → resultado → hora.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** recorrido completo: cada pantalla en 375 y 1280.
- **Verificación:** `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` · `pnpm --filter @fo/web test:e2e` · `scripts/frontend/check-tokens.sh` · `scripts/frontend/lighthouse.sh` · `node scripts/frontend/bundle-budget.mjs` · `node scripts/frontend/check-guide.mjs` · `pnpm audit --prod --audit-level high` · `scripts/sdd/check.sh`.
- **Riesgos:** No corrige código de otras zonas: cada defecto se reporta y el coordinador abre una tarea `fix` (T38+) en la zona dueña.

## Regla principal
**No corriges código de la app ni pruebas de otras tareas.** Cada defecto va a `## Defectos para el coordinador` con: pantalla/ruta, pasos, esperado vs. obtenido, CA, archivo probable (zona dueña), gravedad (bloqueante/menor) y si lo reprodujiste o lo dedujiste. Sigue con el resto; no te bloquees por un defecto. Una prueba tuya que falle por un defecto real se marca `test.fixme` con el número del defecto, no se borra.

## Trabajo por bloques (commit y entrada de checkpoint al cerrar cada uno; si te cortan, se retoma desde el último)
1. **E2E críticos (`e2e/critical/**`, §16.2):** recorridos completos con la clave de prueba de Turnstile: login → crear nota con portada → publicar → verla en público (`/notas/<slug>` y en `/`); crear álbum con fotos y publicarlo → verlo en `/galeria`; editar redes → verlas en el pie; un editor no puede borrar (UI oculta y API 403). Datos propios creados y borrados al final; nada de `.first()`/`.last()` de orden; URLs relativas.
2. **Barridos `t37-*`:** axe (`@axe`) en **todas** las rutas públicas y del panel (enumera las rutas del árbol `src/routes`, excluye `/dev` y pruebas `t06-*`) y en cada diálogo abrible; teclado (orden de foco, enlace de salto, foco visible, Escape en diálogos); `prefers-reduced-motion`; SEO de públicas (title, description, canonical, OG, JSON-LD, `noindex` en panel); estados HTTP (200/301/404/500 según CA-50/51); CSP sin violaciones en todas las rutas; INP (`@inp`, CPU 4×) en el visor, la fachada y compartir. Reutiliza los fixtures; no dupliques lo que ya prueba una tarea salvo para el barrido completo.
3. **Recorrido de capturas `t37.shots.ts`:** cada pantalla en 375 y 1280 en `evidence/T37/`. **Mira cada una.**
4. **Medición:** `scripts/frontend/lighthouse.sh T37` con **todas** las rutas públicas (`/`, `/notas`, `/notas/<slug>`, `/galeria`, `/galeria/<slug>`, `/aviso-de-privacidad`), presupuesto, `check-tokens`, `check-guide`, `pnpm audit --prod --audit-level high`. S-05 (`/galeria/<slug>`) sigue hidratado: si su LCP supera 2500 ms, es un defecto con el desglose de Lighthouse (fases del LCP y recursos), no lo corrijas.
5. **Clon limpio:** `git clone` de tu rama a un directorio de `/tmp` → `pnpm install --frozen-lockfile`, migraciones y semilla (los scripts del repo), `pnpm build`, suite E2E completa **una vez** (`--workers=3`). Anota tiempos y resultado; borra el clon.
6. **Auditoría conjunta:** Impeccable (`audit` y `critique`) de **todas** las pantallas juntas por consistencia (espaciado, tipografía, estados vacíos/error, botones, diálogos), Taste y Emil. Hallazgos a `## Defectos para el coordinador` (o «propuesta» si es de gusto), no los corrijas.
7. **`docs/frontend/evidencia.md`:** índice de evidencia por tarea y pantalla, y tabla **CA → comando → resultado → hora** (`scripts/sdd/now.sh`) para CA-43…CA-57.

## Conocidos que debes comprobar
- `t05-shell` «vista previa respeta gate de editor-temporal» en `chromium-mobile` falló de forma intermitente bajo carga (se queda en la vista previa 30 s). Intenta reproducirlo (`--repeat-each` con carga) y, si sale, documenta la causa probable.
- Las páginas públicas sin hidratación (ADR-0037): S-03 usa `$lib/enhance/post.ts`. Sin JS todo debe funcionar.

## Ritmo y reglas
- **Cuota:** la suite completa solo en el bloque 5 (clon limpio). En los demás, corre solo tus archivos (`t37-`, `critical/`). Filtra salidas (`| tail -n 40`, `grep -E 'passed|failed|✘'`). **Sin avisos intermedios.**
- Puerto 5237 (preview 5437) con `scripts/frontend/dev.sh T37`; ciérralo al terminar.
- Lee antes `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/skills.md` y las skills que marca (Taste, Impeccable con `reference/audit.md` y `reference/critique.md`, Emil); sin subagentes, paletas ni `.taste-skill/`.
- Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar. No imprimas `.dev.vars`, cookies ni contraseñas.
- Al terminar o bloquearte: `hc send t6g "T37 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T37.md"`.
