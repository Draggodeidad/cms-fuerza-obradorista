# Encargo T33 — reviewer

- Feature: 004-frontend-mvp
- ID: T33 (S-05 Álbum con visor)
- Rol: reviewer de contrato, seguridad y diseño (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `b437f3d`
- Rama: `feat/004-t33-lightbox`
- HEAD a revisar: `aff28b1`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T33`
- Documentos: `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T33-implementer.md` (tarjeta y reglas), `dispatch/T33-implementer-ampliacion.md` (dos ampliaciones), `dispatch/T33-implementer-cambios.md` (carrera de `jitless` y aclaración), `spec.md` (CA-20, CA-48, CA-49, CA-50, CA-51 aclarado, S-29, S-36, S-37, S-47, CA-43, CA-44, CA-46, CA-56, CA-57), `docs/adr/0036*.md`, inventario S-05, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/skills.md`.
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T33-review.md` (heredoc entre comillas, `<<'EOF'`) y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T33/review/`. Puerto 5233; ciérralo. No modifiques datos de la semilla.

**Ritmo de cuota:** no corras la suite E2E completa ni Lighthouse. Filtra las salidas (`| tail -n 40` o `grep -E 'passed|failed|✘'`). Skills del reviewer según `docs/frontend/skills.md`, un solo contexto, `## Skills` breve.

1. Corre Vitest, `check-tokens`, `node scripts/frontend/bundle-budget.mjs` (sin otros builds), `FO_TASK=T33 pnpm --filter @fo/web test:e2e t33- t05- t03- --workers=2`.
2. **Seguridad (lo principal):**
   - `hooks.client.ts` (`init` con importación dinámica de `$lib/zod-jitless` en `/admin` y `/dev/ui`) y los `import` en `routes/admin/+layout.ts` y `routes/dev/ui/+layout.ts`: ¿queda alguna ruta con CSR que valide con Zod en el navegador sin `jitless` (busca con `rg`)? ¿La expresión de ruta cubre `/admin`, `/admin/…`, `/dev/ui`, `/dev/ui/…` y no otras? CSP sin cambios (ni `unsafe-eval`).
   - `scripts/frontend/bundle-budget.mjs` (`2a64be4`): acepta sin mapa solo el `rolldown-runtime` con SHA-256 fijo. ¿Puede colarse código sin inspeccionar? ¿Falla cerrado si el runtime cambia? Comprueba que sigue fallando ante Zod (p. ej. reintroduciendo temporalmente la reexportación en `$lib/media.ts` **sin commit** y revirtiendo).
   - `$lib/media.ts` sin reexportación de `mediaUrl`; la prueba lo importa de `@fo/shared/media`.
3. **Contrato S-05:** 404 real para `null`, slug mal formado y slug viejo (sin 301, CA-51 aclarado); cabecera con fecha (S-36) y lugar; rejilla con botones «Abrir foto N de M»; visor `<dialog>` modal con foco atrapado y devuelto, ← → y Esc, contador, pie y crédito sin hueco, foco doble sobre `ink` (S-47); gestos 1:1 interrumpibles con umbral, `touch-action`, reducido a fundidos ≤ 120 ms con `prefers-reduced-motion`; precarga de vecinas; álbum vacío sin visor y de 1 foto sin flechas (S-37); JSON-LD y SEO; textos en `ui-text/public-album.ts`.
4. **Presupuesto:** S-05 en 61 436/61 440 B (aceptado por el coordinador; anota riesgos concretos, no lo pidas como bloqueo salvo que exceda). Revisa que `286a61b`/`e5178e7` no quitaran accesibilidad ni gestos.
5. **Diseño** en 375 y 1280: capturas de **Evidencia** completas y legibles (míralas), sin desborde, objetivos ≥ 44 px, foco visible.

Clasifica: **bloqueante** o **sugerencia**, con archivo:línea, reproducción y corrección; distingue lo reproducido de lo deducido. Defectos de componentes de otras tareas, aparte. Veredicto explícito. Al terminar: `hc send t6g "T33 reviewer hecho: specs/004-frontend-mvp/checkpoints/T33-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
