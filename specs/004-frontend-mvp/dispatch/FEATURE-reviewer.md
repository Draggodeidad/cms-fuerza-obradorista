# Encargo — revisión completa de la feature 004 (antes del cierre)

- Feature: 004-frontend-mvp · Rol: reviewer (ningún otro agente ha revisado la feature como conjunto)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`, `AGENTS.md`, `apps/web/AGENTS.md`
- Worktree (cwd, HEAD separado, solo lectura): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-FREV` · HEAD `c8da6eb`
- Diff a revisar: `git diff main...HEAD` (todas las tareas T01…T56 integradas, salvo T56–T58 en curso)
- Documentos: `docs/constitution.md`, `specs/004-frontend-mvp/{spec,plan,tasks}.md`, `docs/adr/` (0018 en adelante y 0036–0038), `docs/frontend/evidencia.md`.
- Alcance de edición: **solo** `specs/004-frontend-mvp/checkpoints/FEATURE-review.md` (heredoc entre comillas). Sin commits. Puerto `FO_TASK=T59` si necesitas el servidor.

Cada tarea ya pasó su revisión individual: **no** repitas revisiones tarea a tarea. Busca lo que solo se ve en el conjunto, por orden de prioridad, y para cuando tengas una lista sólida (no hace falta ser exhaustivo):

1. **Seguridad transversal:** renderizado de HTML de notas (sanitización y CSP coherentes entre servidor, `{@html}` y el editor), cookies y sesión (ADR-0036/0038), datos del panel que lleguen a páginas públicas o a la caché, secretos o datos personales en el cliente, en los logs o en `evidence/`.
2. **Constitución:** principios incumplidos en el conjunto (textos de UI fuera de `@fo/shared/ui-text`, accesibilidad, dependencias nuevas sin ADR, rendimiento público).
3. **Coherencia entre tareas:** duplicados (dos helpers que hacen lo mismo), patrones contradictorios (dos formas de llamar a la API, de mostrar errores o de guardar borradores), código muerto, rutas de `/dev/ui` que lleguen a producción.
4. **Trazabilidad:** CA-01…CA-57 de `spec.md` contra `evidencia.md` y la tabla de trazabilidad de `tasks.md`: algún CA sin prueba real.

Verificación barata permitida: `pnpm lint`, `pnpm typecheck`, `rg`, lectura de código, `pnpm build` si hace falta para comprobar qué llega al cliente. **Sin** suite E2E completa ni Lighthouse. Filtra salidas.

Clasifica: **bloqueante** (impide cerrar la feature) o **sugerencia**, con archivo:línea, reproducción y corrección propuesta; separa lo reproducido de lo deducido. Veredicto explícito. Al terminar: `hc send t6g "FEATURE reviewer hecho: specs/004-frontend-mvp/checkpoints/FEATURE-review.md"`. Sin subagentes, sin push, sin cambiar permisos.
