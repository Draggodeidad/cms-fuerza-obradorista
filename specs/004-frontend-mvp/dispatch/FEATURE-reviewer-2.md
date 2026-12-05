# Encargo — revisión profunda de la feature 004 (Codex)

- Feature: 004-frontend-mvp · Rol: reviewer de la feature como conjunto (segunda pasada; la primera fue superficial y la de Antigravity no llegó a entregarse: `checkpoints/FEATURE-review.md`)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`, `AGENTS.md`, `apps/web/AGENTS.md` (léelos primero)
- Worktree (cwd, HEAD separado, solo lectura): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-FREV3` · HEAD `e805f58`
- Diff: `git diff main...HEAD`. Quedan fuera (en curso, se revisan aparte): T59 (pruebas de CA-44/46, ya revisada) y T61 (corrección de `Select`, por hacer).
- Documentos: `docs/constitution.md`, `specs/004-frontend-mvp/{spec,plan,tasks}.md`, `docs/adr/` (0018 en adelante y 0036–0038), `docs/frontend/evidencia.md`, `MEMORY.md`.

## Archivos que puedes tocar
**Solo** `specs/004-frontend-mvp/checkpoints/FEATURE-review-2.md` (créalo). Sin commits, sin push, sin tocar código ni configuración. Puedes ejecutar comandos de lectura y `pnpm build`.

## Qué revisar (profundidad, no velocidad)
Cada tarea ya pasó su revisión individual; busca lo que solo se ve en el conjunto. En cada punto, anota **qué examinaste** (archivos, búsquedas con `rg`, comandos) aunque no encuentres nada: «sin hallazgos» solo vale con esa lista.

1. **Seguridad transversal:**
   - Todo `{@html}` y cualquier inserción de HTML: de dónde viene, quién lo sanea (servidor o cliente) y si la CSP (`hooks.server.ts`, `svelte.config`) lo cubre.
   - Cookies, sesión y guardas del panel (ADR-0036, ADR-0038): ¿alguna ruta `admin` sin guarda? ¿alguna `+page.server.ts` pública que lea datos del panel?
   - Datos que llegan al cliente: `load` que devuelvan más campos de los que usa la página (correos, roles, IDs internos), en especial en páginas públicas y en la vista previa.
   - Secretos o datos personales en el bundle (`pnpm --filter @fo/web build` y `rg` en `.svelte-kit/cloudflare` o el directorio de salida), en `specs/004-frontend-mvp/evidence/` (capturas y logs) y en los textos.
   - `/dev/ui` y rutas de prueba (`t06-*`): ¿llegan a producción? ¿Qué las protege?
2. **Constitución:** textos de UI fuera de `@fo/shared/ui-text`, dependencias nuevas sin ADR (`git diff main...HEAD -- '**/package.json'`), accesibilidad, presupuesto público.
3. **Coherencia entre tareas:** duplicados (dos helpers para lo mismo: formateo de fechas, errores de API, borradores, toasts, subida), patrones contradictorios, código muerto (exportaciones sin uso).
4. **Trazabilidad:** CA-01…CA-57 contra la tabla de trazabilidad de `tasks.md` y `evidencia.md`: algún CA sin prueba real o con una prueba que no comprueba lo que dice.

## Criterio de aceptación de tu trabajo
- Handoff con los cuatro puntos, cada uno con lo examinado y sus hallazgos.
- **No** corras la suite E2E completa ni Lighthouse.

## Handoff obligatorio: `specs/004-frontend-mvp/checkpoints/FEATURE-review-2.md`
Archivos cambiados (ninguno salvo el handoff); comandos que corriste con resultado y hora (`scripts/sdd/now.sh`); hallazgos **bloqueante**/**sugerencia** con archivo:línea, reproducción y corrección, separando lo reproducido de lo deducido; veredicto **aprobado** o **cambios**; dudas abiertas.

No imprimas `.dev.vars`, cookies ni contraseñas. Al terminar o si te bloqueas: `hc send t6g "FEATURE reviewer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/FEATURE-review-2.md"`.

## Cuota (Codex)
La cuota semanal es escasa: prioriza el punto 1 (seguridad) y el 3 (coherencia); en el 2 y el 4 basta con búsquedas dirigidas. Un `pnpm --filter @fo/web build` como máximo. Salidas filtradas. Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`. Al terminar: `hc send t6g "FEATURE reviewer hecho: specs/004-frontend-mvp/checkpoints/FEATURE-review-2.md"`.
