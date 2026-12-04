# Encargo T31 — reviewer

- Feature: 004-frontend-mvp
- ID: T31 (S-03 Detalle de nota)
- Rol: reviewer (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `c2b064c` (rama ya rebasada sobre la integración)
- Rama: `feat/004-t31-public-post`
- HEAD a revisar: `9acbec9`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T31`
- Documentos: encargos `dispatch/T31-implementer*.md` (en la raíz `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/`), `spec.md` (CA-18, CA-34, CA-48, CA-49, CA-50, CA-51, CA-56, CA-57), `docs/adr/0037-detalle-de-nota-sin-hidratacion.md`, `apps/web/AGENTS.md`, `DESIGN.md` (solo para el criterio visual).
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T31-review.md` (heredoc entre comillas, `<<'EOF'`). Puerto 5231; ciérralo. Sin commits.

**Ritmo de cuota:** no corras la suite E2E completa ni Lighthouse (el coordinador ya midió: S-03 1683 B, LCP 1878 ms). Filtra las salidas.

1. `pnpm --filter @fo/web test`, `FO_TASK=T31 pnpm --filter @fo/web test:e2e t31- t07- --workers=2`, `node scripts/frontend/bundle-budget.mjs`.
2. **ADR-0037 (lo principal):** el HTML de S-03 no carga el arranque de SvelteKit; `$lib/enhance/post.ts` se sirve compilado con `?worker&url` (formato, `type="module"`, caché `immutable`, funciona en `dev` y en `build`); el verificador **cuenta** ese módulo y **sigue rechazando** dependencias prohibidas dentro de él (repítelo de forma temporal y restaura con `git diff --exit-code`). CSP sin cambios y sin violaciones.
3. **Mejora progresiva:** sin JS, enlaces de compartir visibles y botones ocultos; fachadas solo con enlace (CA-34). Con JS: copiar anuncia en `role="status"` (error incluido), `navigator.share` solo si existe, fachadas activan `iframe` y X carga su widget. ¿Qué pasa si hay varias `.reading` o ninguna sección de compartir?
4. Contenido: `contentHtml` tal cual, 301 por slug viejo, 404, relacionadas, OG y JSON-LD `NewsArticle` (escape de `</script>`), categoría enlazada en `article-view` (la vista previa del panel, T21, la reutiliza con CSR: que siga funcionando).
5. Mira las capturas de `evidence/T31/` (375 y 1280): jerarquía, desborde, objetivos táctiles y foco.

Clasifica: **bloqueante** o **sugerencia**, con archivo:línea, reproducción y corrección; distingue lo reproducido de lo deducido. Veredicto explícito. Al terminar: `hc send t6g "T31 reviewer hecho: specs/004-frontend-mvp/checkpoints/T31-review.md"`. Sin subagentes, sin push, sin cambiar permisos.
