# Encargo T31 — cierre tras la pausa (rebase, presupuesto y LCP)

- Feature: 004-frontend-mvp · ID: T31 · Rol: implementer
- Rama: `feat/004-t31-public-post`
- HEAD esperado: `473137f` (sin commit: checkpoint y `evidence/T31/lighthouse.json`)
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T31`
- Encargos vigentes: `dispatch/T31-implementer.md` y `dispatch/T31-implementer-ampliacion.md`
- Coordinador: terminal `t6g`

Te cortó el límite de cuota. T33 ya está integrada en `feat/004-frontend-mvp` (`$lib/media.ts` sin Zod,
`jitless` en el hook `init` de `hooks.client.ts`).

**Ritmo de cuota (2026-12-04):** no corras la suite E2E completa (la corre el coordinador). Filtra
las salidas (`| tail -n 40` o `grep -E 'passed|failed|✘'`).

1. Haz commit de tu checkpoint pendiente (el `lighthouse.json` viejo, descártalo si vas a medir de nuevo).
2. **Rebase** de tu rama sobre `feat/004-frontend-mvp` (`git rebase feat/004-frontend-mvp`). Si hay
   conflicto, resuélvelo solo en tus archivos; si toca archivos ajenos, `git rebase --abort` y bloqueo.
   `pnpm install --frozen-lockfile` si cambió algo. Anota la nueva base en el checkpoint.
3. `node scripts/frontend/bundle-budget.mjs` (sin otros builds tuyos): S-03 ≤ 61 440 B, sin Zod; las
   demás rutas sin cambios (S-05 está en 61 436 B: si tu `article-view` afecta S-05, avísalo).
4. **LCP (CA-47/48):** tu Lighthouse dio LCP 3013 ms en `/notas/<slug>`. No repitas a ciegas: abre el
   informe, identifica el elemento LCP y sus fases (TTFB, retraso de carga, carga, render). Causas
   probables: la portada con `loading`/`fetchpriority`/`sizes` mal resueltos tras `responsive-image`,
   fuentes, o la isla de compartir bloqueando. Corrige en tu alcance y vuelve a medir con
   `scripts/frontend/lighthouse.sh T31 /notas/<slug>`. Si la máquina estaba cargada, dilo con datos
   (anota la carga media con `uptime`). Objetivo: ≥ 90 en las cuatro categorías, LCP < 2.5 s, CLS < 0.1.
5. `FO_TASK=T31 pnpm --filter @fo/web test:e2e t31- t07- --workers=2`, `pnpm lint && pnpm typecheck && scripts/sdd/check.sh`.
6. Cierra el checkpoint con `## Skills` completo y commit. Árbol limpio. Avisa:
   `hc send t6g "T31 implementer hecho: specs/004-frontend-mvp/checkpoints/T31.md"`.
