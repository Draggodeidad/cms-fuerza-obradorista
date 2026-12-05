# Encargo T56 — implementer (Antigravity)

- Feature: 004-frontend-mvp · Spec: `specs/004-frontend-mvp/spec.md` (CA-45) · Tarea: **T56**
- Rol: implementer · Instrucciones del rol: `.agents/skills/sdd/references/implementer.md` y `AGENTS.md`, `apps/web/AGENTS.md` (léelos primero)
- Commit base: `253aa83` · Rama: `feat/004-t56-dialog-focus`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T56` · Puerto E2E: `FO_TASK=T56`
- Contexto: defectos D5 y D6 en `specs/004-frontend-mvp/checkpoints/T37.md` (sección «Defectos para el coordinador»).

## Tarjeta (copia literal de tasks.md)

### T56 — `fix` serial: retorno de foco en los diálogos de sesión y conflicto (CA-45)
- **Objetivo:** que al cerrar «Tu sesión expiró» o «Hay cambios más recientes» (Escape o botón) el foco vuelva al control que inició la acción.
- **Origen:** defectos D5 y D6 de T37 (2026-12-04), reproducidos en escritorio y móvil. Diagnóstico del coordinador: el botón Guardar del editor se deshabilita durante el guardado (`disabled={busy || !valid}` en `post-editor.svelte`), el navegador mueve el foco a `body` y `rememberFocus` (al abrirse el diálogo) guarda `body`. Afecta a todos los que abren esos diálogos (editor de notas, editor de álbum, sitio, biblioteca, selector de medios, transiciones editoriales).
- **Rama:** `feat/004-t56-dialog-focus` · **Tamaño:** S · **Puerto:** 5256
- **Depende de:** T09, T20, T37
- **Criterios:** CA-45
- **Alcance:** `apps/web/src/lib/components/admin/dialogs/session-expired-dialog.svelte`, `apps/web/src/lib/components/admin/dialogs/conflict-dialog.svelte`, `apps/web/e2e/t37-dialogs.e2e.ts` (solo quitar los `test.fixme` de D5/D6), `apps/web/e2e/t56-*.e2e.ts`, `specs/004-frontend-mvp/checkpoints/T56.md`.
- **Entregable:** corrección dentro de los dos diálogos, sin tocar a cada llamador (p. ej. recordar el último elemento que perdió el foco antes de abrirse si `activeElement` es `body`, y devolverlo si sigue en el documento y vuelve a estar habilitado; si no, un destino razonable documentado). Sin cambios visuales.
- **Skills:** no aplica.
- **Verificación:** los casos D5/D6 de `t37-dialogs` sin `fixme` en verde en escritorio y móvil; `t09-`, `t20-`, `t23-`, `t49-` en verde; `pnpm lint && pnpm typecheck`.

## Archivos que puedes tocar (y ningún otro)
- `apps/web/src/lib/components/admin/dialogs/session-expired-dialog.svelte`
- `apps/web/src/lib/components/admin/dialogs/conflict-dialog.svelte`
- `apps/web/e2e/t37-dialogs.e2e.ts`: **solo** quitar los `test.fixme` de D5/D6 (y el comentario que los acompaña); no cambies sus aserciones.
- `apps/web/e2e/t56-*.e2e.ts` (nuevo, si hace falta un caso propio)
- `specs/004-frontend-mvp/checkpoints/T56.md` y `specs/004-frontend-mvp/handoff/agy-T56.md`
Si la causa real está en otro archivo (p. ej. el editor), **no lo toques**: bloquéate y explícalo en el handoff.

## Pista del coordinador (verifícala, no la des por cierta)
`rememberFocus` guarda `document.activeElement` al abrirse el diálogo. Como Guardar se deshabilita durante el guardado (`disabled={busy || !valid}` en `post-editor.svelte`), el foco ya está en `body`; `restoreFocus` ve `body.isConnected`, llama a `preventDefault` y enfoca `body`. Una corrección local: registrar en captura (`focusout`/`focusin` en `document`) el último elemento enfocable antes de que el foco caiga a `body`, y al cerrar devolver el foco a ese elemento si sigue conectado y habilitado (esperando un `tick` si se rehabilita al cerrar). Sin cambios visuales ni de texto.

## Criterio de aceptación
- `FO_TASK=T56 pnpm --filter @fo/web test:e2e t37-dialogs --workers=3` en verde **sin `fixme`** (D5/D6 en escritorio y móvil), más `--repeat-each=5` de esos dos casos.
- `FO_TASK=T56 pnpm --filter @fo/web test:e2e t09- t20- t23- t49- t56- --workers=3` en verde.
- `pnpm lint`, `pnpm typecheck` y `scripts/sdd/check.sh` en verde.
- **No** corras la suite E2E completa ni Lighthouse. Filtra salidas largas.
- Commits locales acotados a esos archivos, mensajes en español, **sin** push y **sin** `Co-authored-by`. Árbol limpio al final.

## Handoff obligatorio: `specs/004-frontend-mvp/handoff/agy-T56.md` (inclúyelo en el commit)
Archivos cambiados; causa confirmada (cómo la comprobaste); comandos de verificación con su resultado y hora (`scripts/sdd/now.sh`); dudas abiertas.

No imprimas `.dev.vars`, cookies ni contraseñas. Al terminar o si te bloqueas: `hc send t6g "T56 agy implementer <hecho|bloqueado>: specs/004-frontend-mvp/handoff/agy-T56.md"`.
