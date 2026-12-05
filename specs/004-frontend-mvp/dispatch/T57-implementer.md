# Encargo T57 — implementer

- Feature: 004-frontend-mvp · ID: T57 · Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `c8da6eb` · Rama: `feat/004-t57-password-widget`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T57`
- Alcance de edición: el de la tarjeta. Nada más.
- **Ritmo de cuota:** tarea S; sin suite completa; salidas filtradas; sin avisos intermedios. No leas `DESIGN.md` ni skills de diseño.
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T57.md` · Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

### T57 — `fix` serial: `widget` de Turnstile no reactivo en el formulario de contraseña
- **Objetivo:** eliminar la advertencia `non_reactive_update` de `svelte-check` (`password-form.svelte:39`: `let widget: Turnstile;` con `bind:this`, leído en `widget.reset()`) sin cambiar el comportamiento.
- **Origen:** única advertencia de `pnpm typecheck` desde T16; todas las suites la arrastran.
- **Rama:** `feat/004-t57-password-widget` · **Tamaño:** S · **Puerto:** 5257
- **Depende de:** T16
- **Criterios:** CA-51
- **Alcance:** `apps/web/src/lib/components/admin/password-form/**`, `specs/004-frontend-mvp/checkpoints/T57.md`.
- **Entregable:** `svelte-check` con 0 advertencias; Turnstile se reinicia tras un error igual que antes.
- **Skills:** no aplica.
- **Verificación:** `pnpm typecheck` sin advertencias; `FO_TASK=T57 pnpm --filter @fo/web test:e2e t16- t05- --workers=3`; `pnpm lint`.
- Commits locales acotados, sin push y sin `Co-authored-by`. Árbol limpio.
- Al terminar o bloquearte: `hc send t6g "T57 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T57.md"`.
