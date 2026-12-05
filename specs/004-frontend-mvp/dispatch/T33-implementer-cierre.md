# Encargo T33 — cierre tras la pausa por cuota

- Feature: 004-frontend-mvp · ID: T33 · Rol: implementer
- Rama: `feat/004-t33-lightbox`
- HEAD esperado: `e5178e7` (árbol limpio)
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T33`
- Encargos vigentes: `dispatch/T33-implementer.md` y `dispatch/T33-implementer-ampliacion.md` (las dos ampliaciones ya están hechas)
- Coordinador: terminal `t6g`

Te cortó el límite de cuota. Tu checkpoint registra lo hecho (presupuesto S-05 61 429 B, `t33-` 8/8,
pruebas de CSP/formularios). **Cambio de ritmo por cuota:** no corras la suite E2E completa (la
corre el coordinador al integrar) ni Lighthouse (S-05 no está en CA-47). Filtra las salidas
(`| tail -n 40` o `grep -E 'passed|failed|✘'`).

Para cerrar:
1. Verifica HEAD `e5178e7` y árbol limpio.
2. Comprueba `t33-` contra el último commit (`e5178e7` cambió el visor): `FO_TASK=T33 pnpm --filter @fo/web test:e2e t33- --workers=2`; si `e5178e7` tocó capturas visibles, `scripts/frontend/screenshots.sh T33 && scripts/frontend/screenshots.sh T33 --check` y mira las del visor.
3. `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`, una vez, sin otros procesos tuyos en paralelo.
4. Cierra el checkpoint con `## Skills` completo y un último commit. Árbol limpio.
5. Avisa: `hc send t6g "T33 implementer hecho: specs/004-frontend-mvp/checkpoints/T33.md"`.
