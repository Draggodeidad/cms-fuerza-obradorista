# Encargo T05 — implementer (cambios 1)

- Feature: 004-frontend-mvp
- ID: T05
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `673a93bf7f45b092eab63bb7770b2a4a58fd7298`
- Rama: `feat/004-t05-admin-shell`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T05`
- Alcance: el de `dispatch/T05-implementer.md`, más `apps/web/src/routes/admin/(session)/(panel)/(gated)/+page.svelte` (ya autorizado). No toques `T05-review.md` (léelo: sus dos bloqueantes están confirmados).
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T05.md` (añade)
- Coordinador: terminal `t6g`

Partes de `5d6d4d6`. Un solo turno con commit por punto; avisa solo al final.

1. **Gates en `(sin-marco)`:** la vista previa (y cualquier ruta de ese grupo) aplica `nextStep()` igual que `(gated)` (un `+layout.server.ts` del grupo, según plan §Sesión y gates). E2E con `editor-temporal` y `admin-sin-2fa` en `/admin/notas/1/vista-previa`.
2. **Migas por ruta:** antecesores con enlace (Inicio → Notas → «Nueva nota» / «Editar nota»; Galería → «Editar álbum»), y la página real como único `aria-current="page"`. Las etiquetas salen de `shell.ts`. E2E de las rutas anidadas.
3. **Error del panel:** acción para volver a Inicio y el `requestId` cuando exista (ADR-0027), sin detalles técnicos; mismo para 404.
4. **Menú de cuenta:** el disparador dice el nombre o «Mi cuenta», no «Cuenta editor» (el rol no es un nombre).

Verificación: `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T05 pnpm --filter @fo/web test:e2e t05- t03- && scripts/frontend/screenshots.sh T05 && scripts/frontend/screenshots.sh T05 --check && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`. Mira las capturas tocadas. Commits en español sin `Co-authored-by`; árbol limpio salvo `T05-review.md`. Aviso: `hc send t6g "T05 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T05.md"`.
