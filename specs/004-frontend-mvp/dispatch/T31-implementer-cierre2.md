# Encargo T31 — cierre tras T51 (rebase, presupuesto y LCP)

- Feature: 004-frontend-mvp · ID: T31 · Rol: implementer
- Rama: `feat/004-t31-public-post`
- HEAD esperado: `6661e6e`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T31`
- Encargos vigentes: `dispatch/T31-implementer.md`, `dispatch/T31-implementer-ampliacion.md`, `dispatch/T31-implementer-cierre.md`
- Coordinador: terminal `t6g`

## Respuesta a tu bloqueo de 13:26

Verificado: S-05 ya excedía el presupuesto en la integración sin tu rama. La causa era que SvelteKit
enviaba la lista de rutas al cliente. **T51** (`router: { resolution: 'server' }`) está integrada: en
la raíz S-05 mide ahora 58 242 B. No toques `vite.config.ts` ni archivos de T33.

**Ritmo de cuota:** no corras la suite E2E completa (la corre el coordinador). Filtra las salidas.
No esperes a que la máquina esté libre: el coordinador no corre suites mientras trabajas.

1. `git rebase feat/004-frontend-mvp` (resuelve solo en tus archivos; si hay conflicto ajeno,
   `git rebase --abort` y bloqueo). `pnpm install --frozen-lockfile`. Anota la nueva base.
2. `node scripts/frontend/bundle-budget.mjs`. Si S-03 sigue > 61 440 B, identifica qué aporta tu
   ruta (mira los chunks y mapas de `.svelte-kit/output/client` que carga S-03 y no S-05: la isla de
   compartir, iconos de `@lucide/svelte`, `format`, etc.) y recórtalo **en tu alcance** (p. ej.
   importar cada icono por su ruta `@lucide/svelte/icons/<nombre>`, sacar del cliente lo que solo se
   usa en SSR, evitar hidratar lo que no es interactivo). No relajes el presupuesto.
3. LCP: con el diagnóstico de tu informe (portada ya prioritaria; CSS bloqueante e hidratación),
   mide de nuevo con `scripts/frontend/lighthouse.sh T31 /notas/<slug>` tras el recorte y con
   `uptime` anotado. Si sigue > 2500 ms y la causa está fuera de tu alcance (CSS compartido de los
   layouts), es un **bloqueo con datos** (qué recurso, cuántos ms), no sigas probando.
4. `FO_TASK=T31 pnpm --filter @fo/web test:e2e t31- t07- --workers=2`, `pnpm lint && pnpm typecheck && scripts/sdd/check.sh`.
5. Cierra el checkpoint con `## Skills` y commit. Árbol limpio. Avisa:
   `hc send t6g "T31 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T31.md"`.
