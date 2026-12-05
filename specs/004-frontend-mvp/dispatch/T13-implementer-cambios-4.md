# Encargo T13 — implementer (cambios 4, espera inicial del E2E)

- Feature: 004-frontend-mvp
- ID: T13
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `4a3ee4eda78933b873100acd379d54ca110bf765`
- Rama: `feat/004-t13-reorder`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T13`
- Alcance: solo `apps/web/e2e/t13-reorder.e2e.ts` y el checkpoint. No toques `T13-review.md`.
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T13.md` (añade 3 líneas)
- Coordinador: terminal `t6g`

Cuota justa: no releas skills ni documentos. Parte de `010e34b`.

Integrada en la rama de la feature (con T03 y su sección en `/dev/ui`), `#t13-list` tarda de 3 a 6 s en aparecer en la primera carga de `/dev/ui` en desarrollo (medido por el coordinador). El `beforeEach` espera 5 s y la primera prueba falla. Dale a esa espera el mismo margen que usa T04 (`{ timeout: 30_000 }`), y revisa si alguna otra espera de la primera carga necesita lo mismo. Nada más.

Verificación: `pnpm --filter @fo/web lint && FO_TASK=T13 pnpm --filter @fo/web test:e2e t13-`. Un commit en español sin `Co-authored-by`. Aviso: `hc send t6g "T13 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T13.md"`.
