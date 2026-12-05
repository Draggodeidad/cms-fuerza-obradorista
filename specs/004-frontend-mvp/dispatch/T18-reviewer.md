# Encargo T18 — reviewer

- Feature: 004-frontend-mvp
- ID: T18 (P-02 Inicio)
- Rol: reviewer de contrato y de diseño (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `01f29ef`
- Rama: `feat/004-t18-dashboard`
- HEAD a revisar: `df0201a`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T18`
- Documentos: tarjeta T18 y reglas en `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T18-implementer.md`, `spec.md` (CA-4, CA-43, CA-44, CA-56, CA-57), `plan.md` (§Diseño), `docs/api/posts.md` y `docs/api/albums.md` (listado, `POST /api/admin/albums`), `apps/web/AGENTS.md`, `DESIGN.md`, inventario P-02, `docs/frontend/skills.md`.
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T18-review.md` (escríbelo con un heredoc entre comillas, `<<'EOF'`) y capturas propias sin commit en `specs/004-frontend-mvp/evidence/T18/review/` (esa ruta exacta). Puerto 5218; ciérralo.

1. Skills del reviewer según `docs/frontend/skills.md`, un solo contexto, con banner y `## Skills`.
2. Corre `scripts/frontend/dev-env.sh T18` si hace falta, Vitest, `check-tokens` y `FO_TASK=T18 pnpm --filter @fo/web test:e2e t18- t03- --workers=2` (axe).
3. **Contrato:**
   - dos listados independientes con `Promise.allSettled` (`pageSize=5` y `status=draft&pageSize=5`): carga, vacío y error por tarjeta; «Reintentar» recarga solo su tarjeta; «Sin título» con `title` vacío;
   - «Nuevo álbum»: `POST` con `{}`, `goto` al id, estado ocupado, sin doble envío, error visible;
   - 401 → login con `redirectTo` seguro; 403 de gates por la lógica existente de T03 (sin reimplementarla);
   - request-id en errores, incluido el error estructurado de la API;
   - adaptación de `t03-session.e2e.ts`: que cada caso siga probando lo mismo que antes. Valora el uso de `.first()`/`.last()` sobre «Reintentar»: ¿se puede acotar a la tarjeta por su región o encabezado?
4. **Diseño** frente a `DESIGN.md` en 375 y 1280: jerarquía, accesos rápidos, filas con badge, foco, ≥ 44 px, sin desborde, nada que salte al cargar o fallar.

## Ya visto por el coordinador (verifícalo; amplía si hay más)
a. `error-375.jpg`: debajo del aviso de error quedan ~75 px vacíos dentro de la tarjeta (alto reservado de la carga). ¿Es coherente con «nada desplaza lo que tocas» o es espacio muerto?
b. `datos-1280.jpg`: la tarjeta de borradores se estira a la altura de la de recientes con mucho vacío abajo; un título muy largo ocupa cinco líneas. Valora si conviene limitar líneas o alinear al inicio.

Clasifica: **bloqueante** (contrato, seguridad, `DESIGN.md`, accesibilidad, estado faltante, problema visual evidente) o **sugerencia**, con archivo:línea, reproducción y corrección. Veredicto explícito. Termina todo antes de avisar: `hc send t6g "T18 reviewer hecho: specs/004-frontend-mvp/checkpoints/T18-review.md"`. Sin subagentes, sin push, sin commits, sin cambiar permisos.
