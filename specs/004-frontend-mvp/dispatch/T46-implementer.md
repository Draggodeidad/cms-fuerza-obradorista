# Encargo T46 — implementer

- Feature: 004-frontend-mvp
- ID: T46 (`fix`: prueba de entrega de requisitos de T19 con el editor de T20)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `a08ec2c`
- Rama: `feat/004-t46-handoff-test`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T46`
- Documentos (solo lectura): tarjeta T46 (abajo), `apps/web/src/lib/components/admin/posts-list/publish-handoff.ts`, `apps/web/src/lib/components/admin/post-editor/post-editor.svelte`, `apps/web/src/lib/components/admin/editorial/requirements.svelte`, `apps/web/AGENTS.md`.
- Alcance de edición: `apps/web/e2e/t19-posts.e2e.ts` y `specs/004-frontend-mvp/checkpoints/T46.md`. Nada más (si el defecto fuera de la UI, es bloqueo).
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T46`
  - `pnpm --filter @fo/web lint && FO_TASK=T46 pnpm --filter @fo/web test:e2e t19-posts --repeat-each=5 --workers=2 && FO_TASK=T46 pnpm --filter @fo/web test:e2e t20- --workers=2`
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T46.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

### T46 — `fix` serial: prueba de entrega de requisitos (T19) con el editor de T20
- **Objetivo:** que «publicación incompleta entrega requisitos al editor» pruebe la entrega completa ahora que existe el editor.
- **Origen:** suite integrada tras T20 (2026-12-03): `t19-posts.e2e.ts:197` espera `sessionStorage['fo:publish-missing:{id}']` en el editor, pero T20 la consume al cargar con `takePublishMissing` (contrato de T19), así que llega `null`. El comportamiento es el correcto; la prueba quedó vieja.
- **Rama:** `feat/004-t46-handoff-test` · **Tamaño:** S · **Puerto:** 5246
- **Depende de:** T19, T20
- **Criterios:** VB
- **Alcance:** `apps/web/e2e/t19-posts.e2e.ts`. Solo la prueba.
- **Entregable:** tras «Publicar» con `PUBLISH_REQUIREMENTS` en el listado, la prueba espera el editor de la nota con el panel de requisitos de T14 mostrando el requisito de título (localizador acotado) y la clave de `sessionStorage` ya borrada. Sin `.first()`/`.last()` de orden.
- **Skills:** no aplica.
- **Verificación:** `FO_TASK=T46 pnpm --filter @fo/web test:e2e t19-posts --repeat-each=5 --workers=2` en verde en los dos proyectos, y `t20-` en verde.

## Reglas
- Sin suite completa (la corre el coordinador). **No envíes avisos intermedios.** Commit acotado (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio. Sin subagentes; no cambies permisos ni sandbox. No imprimas `.dev.vars` ni cookies.
- Al terminar o bloquearte: `hc send t6g "T46 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T46.md"`.
