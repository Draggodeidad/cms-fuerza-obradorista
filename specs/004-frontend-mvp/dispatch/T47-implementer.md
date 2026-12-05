# Encargo T47 — implementer

- Feature: 004-frontend-mvp
- ID: T47 (`fix`: prueba de entrega de requisitos de T22 con el editor de T23)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `c5ea0c8`
- Rama: `feat/004-t47-album-handoff-test`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T47`
- Documentos (solo lectura): tarjeta T47 (abajo), `apps/web/src/lib/components/admin/posts-list/publish-handoff.ts`, `apps/web/src/routes/admin/(session)/(panel)/(gated)/galeria/[id]/+page.svelte`, `apps/web/src/lib/components/admin/editorial/requirements.svelte`, `apps/web/AGENTS.md`.
- Alcance de edición: `apps/web/e2e/t22-albums.e2e.ts` y `specs/004-frontend-mvp/checkpoints/T47.md`. Nada más (si el defecto fuera de la UI, es bloqueo).
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T47`
  - `pnpm --filter @fo/web lint && pnpm exec prettier --check apps/web/e2e/t22-albums.e2e.ts && FO_TASK=T47 pnpm --filter @fo/web test:e2e t22-albums --repeat-each=5 --workers=2 && FO_TASK=T47 pnpm --filter @fo/web test:e2e t23- --workers=2`
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T47.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

### T47 — `fix` serial: prueba de entrega de requisitos (T22) con el editor de T23
- **Objetivo:** que «publicación incompleta entrega requisitos al editor» de T22 pruebe la entrega completa ahora que existe el editor de álbum.
- **Origen:** suite integrada tras T23 (2026-12-03): `t22-albums.e2e.ts:211` espera `sessionStorage['fo:publish-missing:{id}']` en el editor, pero T23 la consume al cargar con `takePublishMissing`, así que llega `null` (desktop y móvil). Mismo caso que T46.
- **Rama:** `feat/004-t47-album-handoff-test` · **Tamaño:** S · **Puerto:** 5247
- **Depende de:** T22, T23
- **Criterios:** VB
- **Alcance:** `apps/web/e2e/t22-albums.e2e.ts`. Solo la prueba.
- **Entregable:** tras «Publicar» con `PUBLISH_REQUIREMENTS` en el listado, la prueba espera el editor del álbum con el panel de requisitos de T14 («Antes de publicar») mostrando «Agrega al menos una foto» (localizador acotado) y la clave de `sessionStorage` ya borrada. Sin `.first()`/`.last()` de orden. Formato con Prettier.
- **Skills:** no aplica.
- **Verificación:** `FO_TASK=T47 pnpm --filter @fo/web test:e2e t22-albums --repeat-each=5 --workers=2` en verde en los dos proyectos, `t23-` en verde y `pnpm exec prettier --check apps/web/e2e/t22-albums.e2e.ts`.

## Reglas
- Sin suite completa (la corre el coordinador). **No envíes avisos intermedios.** Commit acotado (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio. Sin subagentes; no cambies permisos ni sandbox. No imprimas `.dev.vars` ni cookies.
- Al terminar o bloquearte: `hc send t6g "T47 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T47.md"`.
