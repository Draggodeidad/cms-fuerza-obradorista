# Encargo T62 — implementer

- Feature: 004-frontend-mvp · ID: T62 · Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`, `apps/web/AGENTS.md`
- Commit base: `ed81783` · Rama: `feat/004-t62-editor-image-alt`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T62`
- Alcance de edición: el de la tarjeta. Nada más.
- **Cuota semanal escasa:** tarea S; sin suite completa; salidas filtradas; sin avisos intermedios. No leas `DESIGN.md` ni skills de diseño.
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T62.md` · Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

### T62 — `fix` serial: imagen del editor sin `alt` mientras carga
- **Objetivo:** que el nodo de imagen del editor no muestre en el DOM un `<img>` sin `src` ni `alt` mientras se carga el medio.
- **Origen:** validación integrada final (2026-12-05): `t12-editor.e2e.ts:176` «fachadas completas y vista de prueba pasan axe» (`chromium-mobile`) falló con `image-alt` (crítico) en `#t12-content-image-… > img`, `html: "<img>"`. Aislada pasa 20/20: aparece cuando la API tarda. Causa (coordinador): `node-views.ts` añade `picture` al DOM antes de `load(id).then(show)`; `src`, `alt` y `hidden` solo se asignan en `show`.
- **Rama:** `feat/004-t62-editor-image-alt` · **Tamaño:** S · **Puerto:** 5262
- **Depende de:** T11, T12
- **Criterios:** CA-44
- **Alcance:** `apps/web/src/lib/components/admin/editor/node-views.ts`, una prueba en `apps/web/e2e/t62-*.e2e.ts` (o unitaria junto a `node-views.ts`), `specs/004-frontend-mvp/checkpoints/T62.md`.
- **Entregable:** el `<img>` empieza oculto (y sin exponerse a tecnologías de apoyo) hasta que `show` recibe el medio; durante la carga se muestra el estado de carga existente si lo hay. Prueba que retrase la respuesta del medio (`page.route` con demora) y pase axe durante la carga.
- **Skills:** no aplica.
- **Verificación:** la prueba nueva falla antes del cambio y pasa después; `t12-editor`, `t11-` en verde; `pnpm lint && pnpm typecheck` (0 advertencias).
- Commits locales acotados, sin push y sin `Co-authored-by`. Árbol limpio.
- Al terminar o bloquearte: `hc send t6g "T62 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T62.md"`.
