# Encargo T31 — ampliación de alcance (respuesta al bloqueo de 12:15)

- Feature: 004-frontend-mvp
- ID: T31 (S-03 Detalle de nota) · Rol: implementer
- Commit base: `830e1c8` (sin cambios)
- Rama: `feat/004-t31-public-post`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T31`
- Encargo principal: `specs/004-frontend-mvp/dispatch/T31-implementer.md` (sigue vigente en todo lo demás)
- Coordinador: terminal `t6g`

## Decisión del coordinador

Bloqueo verificado en el código: `apps/web/src/lib/content/article-view.svelte` (T07) pinta la
categoría como `<p>` sin enlace y la portada con un `<img>` propio (sin `sizes` ni
`responsive-image`), y no admite otra cabecera. Se amplía el alcance de T31 para ajustar
`article-view` en lugar de duplicar la cabecera en `public/post/**`: así la vista previa del
panel (T21, CA-7) sigue mostrando exactamente lo que ve el público.

## Alcance añadido (solo este archivo)

- `apps/web/src/lib/content/article-view.svelte`

## Contrato

- **Categoría:** enlace a `/notas?categoria={post.category.slug}` (codifica el slug con
  `encodeURIComponent`), mismo estilo visual (`text-kicker uppercase text-primary`), objetivo
  táctil ≥ 44 px de alto sin cambiar el aspecto (relleno o `min-h-touch-target` con
  `inline-flex items-center`), foco visible. `PublicPost.category` y `PostDetail.category`
  (`CategoryItem`) traen `slug`.
- **Portada:** `responsive-image.svelte` (`$lib/components/public/media/responsive-image.svelte`)
  con `priority` y un `sizes` acorde al ancho de lectura (`max-w-reading-max`), dentro del mismo
  `<figure>` con el `figcaption` del crédito. Si las clases de `responsive-image`
  (`h-full w-full object-cover`) deforman la proporción en el `figure`, envuelve la imagen en un
  contenedor con la proporción real (`aspect-ratio` desde `width`/`height`) en lugar de editar
  `responsive-image` (sigue fuera de alcance). Sin portada, sin hueco.
- Nada más cambia: `h1`, fecha, `ContentBody` y las props (`{ post }`) quedan igual. No añadas
  JS de cliente ni dependencias del panel.
- Commit propio (`refactor(contenido): …` o `feat(contenido): …`) **antes** del trabajo de la
  página, verificado con `FO_TASK=T31 pnpm --filter @fo/web test:e2e t07-` en verde y una mirada
  a las capturas de T07 (`/dev/contenido`, `/dev/ui#t07`) sin regresión visual (no regeneres la
  evidencia de T07; anota en tu checkpoint lo que comprobaste).
- Las pruebas E2E de T31 cubren el enlace de categoría (`href` correcto) y la portada con
  `srcset`, `sizes`, `width`/`height` y `fetchpriority="high"` sin `loading="lazy"`.

## Reglas

- Todo lo demás del encargo principal sigue vigente (sin avisos intermedios, bloques con commit,
  checkpoint añadido, sin push, sin `Co-authored-by`).
- Al terminar o bloquearte: `hc send t6g "T31 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T31.md"`.
