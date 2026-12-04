# Encargo T26 — implementer, cambios de la revisión 1

- Feature: 004-frontend-mvp
- ID: T26 (P-10 Datos del sitio y P-12 Categorías) · Rol: implementer
- Commit base: `314276e` · HEAD revisado: `517e0d2`
- Rama: `feat/004-t26-site-settings`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T26`
- Encargo principal (alcance y reglas vigentes): `specs/004-frontend-mvp/dispatch/T26-implementer.md`
- Revisión: `specs/004-frontend-mvp/checkpoints/T26-review.md` (en tu worktree, sin commit; no la edites ni la borres)
- Coordinador: terminal `t6g`

## Hallazgos verificados por el coordinador (todos se corrigen)

1. **El guardado pisa cambios posteriores** (`sitio/+page.svelte` ~:333–:345). Mientras el `PUT` está en curso el formulario sigue editable y, al responder, `apply()` sustituye lo editado después y `discard()` borra el respaldo. Corrección: toma una instantánea del formulario al enviar; al responder, toma `updatedAt` y los datos devueltos solo para los campos que no cambiaron desde la instantánea (los cambiados después siguen sucios, con la barra de cambios), y borra el respaldo solo si los textos no cambiaron. Alternativa aceptable: bloquear la edición durante el guardado (`fieldset disabled` + estado ocupado visible) — elige una y pruébala.
2. **Respuestas de categoría tardías cancelan otra fila** (`admin/categories/categories.svelte` ~:88–:115). El `cancel()` de una respuesta vieja (éxito o 409) cierra la edición de otra fila. Corrección: asocia cada respuesta a su fila/edición (id de edición o secuencia capturada antes del `await`); solo cierra la edición si sigue siendo la misma; la fila toma la respuesta igualmente.
3. **Hueco vacío** (`+page.svelte` ~:467–:479, `min-h-3xl`). ~100 px vacíos bajo el encabezado en 375 y 1280. Reserva solo la altura de una línea de aviso (o coloca el aviso/barra donde no desplace controles) con geometría proporcionada.
4. **Capturas móviles poco legibles** (`portada-375.jpg`, `conflicto-*`). La barra fija se imprime encima de campos en la captura de página completa y los diálogos muestran el contenido de fondo partido. Encuadra con capturas de viewport (desplazando hasta cada estado) o con la barra en su sitio sin tapar campos; los diálogos, con el diálogo entero visible.
5. **Errores sin icono** (`settings/text-field.svelte` ~:60, `settings/image-field.svelte` ~:49, `categories.svelte` ~:160, `+page.svelte` ~:480). Icono decorativo (`CircleAlert`, `aria-hidden="true"`) junto a cada mensaje de error, como hizo T25.
6. **`ConfirmDialog` de salir sin `fullscreen`** (`+page.svelte` ~:753). Pásale `fullscreen` (T45). Los diálogos compartidos de conflicto y sesión **no** son tuyos (van en T49).
7. **Request-id ausente** (`+page.svelte` ~:480 solo para `NOT_FOUND`; `categories.svelte` ~:50 y ~:81 usan `fetch` sin capturarlo). Muestra el request-id en todos los errores de servidor del guardado y de cada fila de categoría.

Además (de la revisión, sin prueba dirigida): `load()` (~:250–:273) aplica respuestas sin secuencia; añade la secuencia como en T25.

## Pruebas nuevas (E2E en `t26-settings.e2e.ts`)

- PUT retrasado + edición posterior: el valor nuevo sobrevive (o el formulario está bloqueado, según la opción elegida).
- PATCH de categoría retenido, Escape, editar otra fila, liberar 409 y éxito: la segunda edición sigue abierta.
- Icono en error de campo, request-id en error 500 del guardado y de una fila, diálogo de salida a pantalla completa en 375.

## Verificación

`pnpm --filter @fo/web check && pnpm --filter @fo/web lint && scripts/frontend/check-tokens.sh &&
FO_TASK=T26 pnpm --filter @fo/web test:e2e t26- --workers=2 && scripts/frontend/screenshots.sh T26 &&
scripts/frontend/screenshots.sh T26 --check && node scripts/frontend/bundle-budget.mjs` (mira las capturas 375). La suite completa la corre el coordinador al integrar.

## Reglas

Las del encargo principal. Commits acotados (`fix(sitio): …`), checkpoint añadido (no reescrito) con la ronda 1 y `## Skills` actualizado. Trabaja por bloques sin parar; avisa solo al final:
`hc send t6g "T26 implementer hecho: specs/004-frontend-mvp/checkpoints/T26.md"`.
