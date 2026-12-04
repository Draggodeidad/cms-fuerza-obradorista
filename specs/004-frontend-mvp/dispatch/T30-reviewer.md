# Encargo T30 — reviewer

- Feature: 004-frontend-mvp
- ID: T30 (S-02 Listado de notas)
- Rol: reviewer de contrato y de diseño (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `b437f3d`
- Rama: `feat/004-t30-public-posts`
- HEAD a revisar: `3002e3b`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T30`
- Documentos: tarjeta T30 y reglas en `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T30-implementer.md`, `spec.md` (CA-17, CA-50, CA-51, S-29, S-31, CA-43, CA-44, CA-49, CA-56, CA-57), `plan.md` (§Datos por superficie, §CSP y cabeceras), inventario S-02 (y §4/§5), `packages/server/src/public/index.ts` (`listPublishedPosts`, `listCategories`), cabeceras de `public/**`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/skills.md`.
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T30-review.md` (heredoc entre comillas, `<<'EOF'`) y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T30/review/`. Puerto 5230 (preview 5430); ciérralos. No modifiques datos de la semilla.

1. Skills del reviewer según `docs/frontend/skills.md`, un solo contexto, con banner y `## Skills`.
2. Corre Vitest, `check-tokens`, `node scripts/frontend/bundle-budget.mjs` (sin otros builds en paralelo), `FO_TASK=T30 pnpm --filter @fo/web test:e2e t30- t06- t03- --workers=2` (axe, `@seo`, `@estado-http`). La suite completa la corre el coordinador al integrar.
3. **Contrato S-02:** `/notas?pagina&categoria`, 12 por página; chips de `listCategories()` con «Todas» y `aria-current` en el activo; chips con desplazamiento horizontal en móvil sin desbordar la página; paginación de T06 que conserva `categoria`; canonical con página y categoría (página 1 sin `pagina`); `rel="prev"/"next"` si el componente SEO lo admite; textos vacíos literales («Aún no hay notas publicadas.» / «No hay notas en esta categoría.»); `csr = false` y 0 KB; parámetro `__t30_empty` protegido con `import.meta.env.DEV`; textos en `ui-text/public-posts.ts`.
4. **S-29 con estado HTTP real (reprodúcelo con `curl -sI` o `request`):** `pagina` no entera, `0`, negativa, con ceros a la izquierda, repetida, fuera de rango; `categoria` mal formada, inexistente o repetida → 404. Página 1 vacía y categoría existente sin notas → 200. Revisa que `error(404)` dentro del `try` no quede tragado y que un error del lector que no sea Zod no se convierta en 404.
5. **SEO:** título, descripción, canonical, Open Graph, Twitter Card y JSON-LD `CollectionPage` con `seo.svelte`/`metadata.ts`; escape del JSON-LD.
6. **Diseño** frente a `DESIGN.md` en 375 y 1280: un solo `display`, sin desborde, objetivos ≥ 44 px (chips y paginación), foco visible, capturas de **Evidencia** completas y legibles (míralas).

Clasifica: **bloqueante** (contrato, seguridad, `DESIGN.md`, accesibilidad, estado faltante, problema visual evidente) o **sugerencia**, con archivo:línea, reproducción y corrección. Distingue lo que reprodujiste de lo deducido del código. Si un defecto está en un componente compartido de otra tarea (T06/T07), anótalo aparte, no como bloqueo de T30. Veredicto explícito. Termina todo antes de avisar: `hc send t6g "T30 reviewer hecho: specs/004-frontend-mvp/checkpoints/T30-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
