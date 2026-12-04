# Encargo T30 — cambios de revisión (ronda 1)

- Feature: 004-frontend-mvp
- ID: T30 (S-02 Listado de notas) · Rol: implementer
- Commit base: `b437f3d` · HEAD revisado: `3002e3b`
- Rama: `feat/004-t30-public-posts`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T30`
- Encargo principal: `specs/004-frontend-mvp/dispatch/T30-implementer.md` (sigue vigente)
- Revisión: `specs/004-frontend-mvp/checkpoints/T30-review.md` (copia en la raíz del repo; en tu worktree está sin commit: **no la incluyas en tus commits** ni la borres)
- Coordinador: terminal `t6g`

## Hallazgos verificados por el coordinador

1. **Bloqueante (confirmado):** `routes/(public)/notas/+page.svelte:24` y `:35` usan `rounded-full` en los chips de categoría. `DESIGN.md` §Shapes: en el sitio público los botones van en `md` (4px); `full` solo en badges de estado y avatares. Cambia a `rounded-md` y conserva el área táctil ≥ 44 px, el estado activo (`aria-current`) y el desplazamiento horizontal en móvil.
2. **Sugerencia (aceptada en parte):** añade a `t30-posts.e2e.ts` casos `@estado-http` para `pagina=01` y `categoria` repetida (404). Conservar la categoría al paginar no se puede probar sin una categoría con más de 12 notas: **no** crees 13 notas; basta con que la prueba compruebe que, en `/notas?categoria=<slug>`, los enlaces de la paginación (si existen) y el canonical llevan `categoria`, o renombra la prueba para que su nombre diga lo que comprueba.

## Pasos

- Commit `fix(notas): …` con el radio y otro `test(notas): …` con las pruebas.
- Regenera las capturas afectadas (`scripts/frontend/screenshots.sh T30` y `--check`) y **mira** al menos `pagina-1-375` y `categoria-1280`.
- Verificación: `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && scripts/frontend/check-tokens.sh && FO_TASK=T30 pnpm --filter @fo/web test:e2e t30- --workers=2`.
- Checkpoint: añade una sección «Cambios de revisión (ronda 1)» con commits y resultados.
- Sin avisos intermedios. Al terminar: `hc send t6g "T30 implementer hecho: specs/004-frontend-mvp/checkpoints/T30.md"`.

---

# Ronda 2 (suite integrada, 2026-12-04)

- Rama: `feat/004-t30-public-posts` (HEAD `d9fbabc`; ya integrada hasta `6aa3ec2` en `feat/004-frontend-mvp`).
- **Defecto verificado por el coordinador:** `apps/web/e2e/t30-posts.e2e.ts:66` espera `rel="canonical" href="http://127.0.0.1:5230/notas?pagina=2"` con el puerto del worktree. En la raíz (puerto 5200) falla en los dos proyectos (suite integrada: 586 pasaron, 12 omitidas, 2 fallaron, ambas esta). El HTML es correcto.
- **Corrección:** construir la URL esperada con el origen real, p. ej. `new URL('/notas?pagina=2', response.url()).href`, y comprobar `rel="canonical" href="<esa URL>"`; igual para `rel="prev"` si se quiere más precisión. Sin puertos ni hosts fijos en ninguna aserción de `t30-*.e2e.ts`.
- Un commit `test(notas): …`. Verificación: `FO_TASK=T30 pnpm --filter @fo/web test:e2e t30- --workers=2` en el worktree **y**, desde la raíz del worktree con otro puerto, `FO_TASK=T00 pnpm --filter @fo/web test:e2e t30-posts --workers=2` si el entorno de la raíz está preparado (si no, anótalo).
- Sin avisos intermedios. Al terminar: `hc send t6g "T30 implementer hecho: specs/004-frontend-mvp/checkpoints/T30.md"`.
