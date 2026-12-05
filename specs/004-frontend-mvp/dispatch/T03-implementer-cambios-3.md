# Encargo T03 — implementer (cambios 3, retoque mínimo)

- Feature: 004-frontend-mvp
- ID: T03
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `4a3ee4eda78933b873100acd379d54ca110bf765`
- Rama: `feat/004-t03-session`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T03`
- Alcance: solo `apps/web/vite.config.ts` (`csp`), `apps/web/src/lib/server/csp.test.ts`, `apps/web/e2e/t03-csp.e2e.ts`, `apps/web/src/routes/admin/(session)/(panel)/(gated)/+page.svelte`, `packages/shared/src/ui-text/auth.ts` y el checkpoint. No toques `T03-review.md`.
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T03.md` (añade 5 líneas; `## Skills` sigue completo)
- Coordinador: terminal `t6g`

Partes de `5d28bc9`, ya verificado en verde. Poca cuota: no releas skills ni documentos largos; lee solo `docs/adr/0026*.md`. Un commit; avisa al final.

1. `frame-src`: quita `https://www.youtube.com`. ADR-0026 admite solo `www.youtube-nocookie.com`, `www.facebook.com`, `www.instagram.com`, `www.tiktok.com` y `platform.twitter.com`. El E2E de CSP comprueba la lista **exacta** de `frame-src` y `script-src` (sin nonces ni hashes) en público y en panel.
2. Página provisional: «Probar acceso» está escrito en el componente y `authText.demoAccess` no se usa. Usa `authDemoText` con esa clave y bórrala de `authText`.

Verificación: `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && FO_TASK=T03 pnpm --filter @fo/web test:e2e t03- && scripts/sdd/check.sh`. El coordinador corre el resto. Commit en español sin `Co-authored-by`; árbol limpio salvo `T03-review.md`. Aviso: `hc send t6g "T03 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T03.md"`.
