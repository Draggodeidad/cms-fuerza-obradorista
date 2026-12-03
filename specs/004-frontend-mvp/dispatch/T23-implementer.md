# Encargo T23 — implementer

- Feature: 004-frontend-mvp
- ID: T23 (P-07 Editor de álbum)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `6976ea9`
- Rama: `feat/004-t23-album-editor`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T23`
- Documentos (solo lectura): `specs/004-frontend-mvp/spec.md`, `plan.md` (§Diseño, §Pruebas, §Protocolo de diseño en tres capas, §Propiedad de archivos), tarjeta T23 (abajo), `docs/constitution.md`, `docs/adr/0026*.md`, `docs/adr/0036*.md`, `docs/api/albums.md`, `docs/api/media.md`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/inventario-pantallas.md` (P-07 completa, P-06 para transiciones y §2/§4/§5), `docs/frontend/skills.md`, `docs/frontend/herramientas.md`
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - `apps/web/src/routes/admin/(session)/(panel)/(gated)/galeria/[id]/**` (sustituye la página provisional)
  - `apps/web/src/lib/components/admin/album-editor/**`
  - `packages/shared/src/ui-text/album-editor.ts`
  - `apps/web/e2e/t23-*.e2e.ts`
  - `apps/web/e2e/shots/t23.shots.ts`
  - `specs/004-frontend-mvp/evidence/T23/**`
  - `specs/004-frontend-mvp/checkpoints/T23.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T23`
  - `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T23 pnpm --filter @fo/web test:e2e t23- && scripts/frontend/screenshots.sh T23 && scripts/frontend/screenshots.sh T23 --check && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T23.md`
  - `FO_TASK=T23 pnpm --filter @fo/web test:e2e --workers=4` (suite completa, una vez al final) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T23.md` (plantilla `specs/_templates/checkpoint-worker.md`, más `## Skills`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

#### T23 — P-07 Editor de álbum
- **Objetivo:** armar y publicar un álbum desde un evento.
- **Rama:** `feat/004-t23-album-editor` · **Tanda:** 6 · **Tamaño:** L · **Puerto:** 5223 (`preview` 5423)
- **Depende de:** T11, T13, T14
- **Inventario:** P-07
- **Criterios:** CA-9, CA-56, CA-57
- **Alcance:** `apps/web/src/routes/admin/(session)/(panel)/(gated)/galeria/[id]/**`, `apps/web/src/lib/components/admin/album-editor/**`, `packages/shared/src/ui-text/album-editor.ts`.
- **Entregable:**
  - Datos con `updatedAt`, subida por lotes y alta en el álbum, biblioteca múltiple, rejilla reordenable, pies, portada, quitar (S-37).
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** con fotos, vacío, subiendo, error por foto, reordenando, edición de alt, requisitos, quitar la última (deshabilitado), conflicto, móvil.
- **Verificación:** VB con `t23`/`T23`.
- **Riesgos:** Carreras entre operaciones de fotos (`EDIT_CONFLICT`); orden con **todos** los IDs; 24+ fotos.
- **Contrato (coordinador, 2026-12-03):** al cargar `/admin/galeria/[id]`, llama a `takePublishMissing(id)` de `admin/posts-list/publish-handoff.ts` (T19). T22 guarda ahí los `PUBLISH_REQUIREMENTS` (`photos`, `altText`) antes de navegar; si hay faltantes, se muestra el panel de requisitos de T14.

## Criterios de aceptación (texto de spec.md)

- **CA-9 (P-07 · T23)** — Editor de álbum: subida múltiple 3 en 3 con reintento → agregar al álbum, biblioteca múltiple sin repetidas, reordenar (arrastrar y botones) enviando **todos** los IDs, pies, portada, quitar foto (deshabilitado en la última de un álbum publicado, S-37), datos con `updatedAt`, `eventDate` según S-36, transiciones y requisitos. · Verificación: VB con `t23`.
| S-36 | `eventDate`: se guarda la medianoche de Ciudad de México en UTC y se muestra solo la fecha, siempre en esa zona. | 13 | T02, T22, T23, T32, T33 |
| S-37 | «Quitar» se deshabilita y se explica en la última foto de un álbum publicado. El público tolera un álbum vacío. | 16 | T23, T33 |

## Instrucciones

- **Antes de escribir código**, lee completos: `apps/web/AGENTS.md` (no se carga solo), `DESIGN.md`, las secciones citadas, `docs/frontend/skills.md`, `docs/frontend/herramientas.md`, `/home/dragodeidad/.agents/skills/design-taste-frontend/SKILL.md`, `/home/dragodeidad/.agents/skills/impeccable/SKILL.md` con `reference/craft-floor.md`, `reference/audit.md` y `reference/critique.md`, y `/home/dragodeidad/.agents/skills/emil-design-eng/SKILL.md`. Aplica solo lo que `docs/frontend/skills.md` marca como aplicable (sin gates, paletas, kits, `.taste-skill/` ni subagentes). Si una skill contradice `DESIGN.md` o `AGENTS.md`, ganan estos; la sugerencia queda como propuesta en el checkpoint.
- **Protocolo AGENTS.md §5** con autorrevisión y registro en `## Skills`.
- **Es una pantalla de composición: reutiliza sin modificar** (lee la cabecera de cada uno antes de usarlo):
  - **Subida:** `admin/media/uploader.svelte` (T11): lotes, compresión, 3 en 3, progreso y error por foto con «Reintentar»; `onuploaded` por foto y `onbatchend` al terminar el lote → `POST /api/admin/albums/:id/photos` con los `id` subidos y toast «Fotos agregadas al álbum.».
  - **Biblioteca:** `admin/media-picker/media-picker.svelte` con `multiple` y `exclude` = IDs ya en el álbum (sin repetidas); `media-edit.svelte` para alt y crédito; `stale-notice.svelte` si aplica.
  - **Orden:** `admin/reorder/reorder.svelte` (T13) con `grid`: arrastrar y «Mover antes»/«Mover después»; `save(ids)` recibe **todos** los IDs → `PATCH …/photos/order`. Actualiza `items` solo al confirmar; ante error vuelve el orden anterior.
  - **Estado y publicación:** `admin/editorial/transitions.svelte`, `requirements.svelte` y `slug-field.svelte` (T14). Para álbumes, los requisitos son `photos` (≥ 1) y `altText` de **todas** las fotos: cada `mediaId` sin alt abre su edición.
  - **Requisitos del listado (contrato):** al cargar `[id]`, llama a `takePublishMissing(id)` de `admin/posts-list/publish-handoff.ts` (T19); si trae faltantes, muestra el panel de requisitos de T14.
  - **Diálogos:** `admin/dialogs/**` (T09): `conflict-dialog`, `confirm-dialog` (quitar foto, despublicar), `destructive-dialog` (archivar con nombre, eliminar), `session-expired-dialog` y `unsaved-bar` para los datos del álbum.
  - `admin/base/**` (T04), `admin/toaster` (T03), `ui/**` (T01), `$lib/format` (fechas S-36), `call`/`mapFailure`/`createApi` de `$lib/api-client`.
- **Contrato (P-07 entera):**
  - Datos (`title`, `slug`, `description`, `eventDate`, `location`) con «Guardar» → `PATCH` con solo los cambiados más `updatedAt`; `updatedAt` se reemplaza con cada respuesta (también tras operaciones de fotos y portada: vuelve a leer el álbum o usa el `updatedAt` devuelto).
  - `eventDate` según S-36: selector de fecha; se guarda la medianoche de Ciudad de México en UTC (`.000Z`) y se muestra solo la fecha en esa zona, con `$lib/format`.
  - Pie por foto → `PATCH …/photos/:mediaId` al perder el foco o con «Guardar pie»; estado guardando/guardado/error por foto.
  - Portada: «Usar como portada» (estrella) → `PATCH` del álbum con `{ coverMediaId, updatedAt }`; la portada actual se distingue y se anuncia.
  - «Quitar del álbum» → confirmación simple → `DELETE …/photos/:mediaId` → toast «Foto quitada del álbum.»; si era la portada, queda sin portada. **S-37:** en la última foto de un álbum publicado, «Quitar» está deshabilitado con una explicación visible (no solo `title`).
  - Errores del inventario P-07 (mensajes literales en `ui-text`): `details.mediaIds`, repetida, orden incompleto, portada ajena, `details.fields`, `PUBLISH_REQUIREMENTS`, `NOT_FOUND` (álbum, foto, imagen), `EDIT_CONFLICT` (en `PATCH` y cuando otra operación de fotos ganó la carrera → recargar el álbum sin perder los datos sin guardar del formulario si es posible, o con `conflict-dialog`), `SLUG_TAKEN`, `INVALID_TRANSITION`, 413/415 por foto. Request-id en los errores.
  - **Carreras:** serializa las operaciones de fotos (una cola: subir-agregar, orden, pie, portada, quitar) para no enviar un orden que omita una foto recién agregada; 24+ fotos sin degradar.
  - Aviso al salir con cambios en los datos (`beforeNavigate` y `beforeunload`).
  - «Eliminar definitivamente» solo para el admin (`page.data.user.role`), con redirección a `/admin/galeria` y toast.
  - Estado vacío de fotos: «Este álbum aún no tiene fotos. Sube las primeras.» con «Subir fotos» y «Agregar desde la biblioteca».
- **Diseño:**
  - Escritorio: datos del álbum y estado en una columna lateral o cabecera compacta; la rejilla de fotos es la protagonista (3–4 columnas, miniaturas 4:3 o 1:1 con proporción reservada, pie debajo, acciones en «⋯» o barra por foto con objetivos ≥ 44 px).
  - Móvil (375): rejilla de 2 columnas; datos del álbum en un acordeón sobre las fotos; «Subir fotos» fijo abajo (abre cámara o galería) sin tapar contenido (reserva inferior); arrastrar con pulsación larga más los botones «Mover antes»/«Mover después».
  - Sin desborde a 375 (con prueba), nada que se mueva bajo el dedo, errores con icono, foco al primer error.
- **E2E:**
  - con el servidor real y la semilla: crear un álbum propio (POST), subir fotos (genera las imágenes como lo hacen `t11-*.e2e.ts`), agregar desde la biblioteca, reordenar (botones y arrastre), pie, portada, quitar, publicar con requisitos y borrar el álbum al final como admin;
  - conflicto real con dos contextos sobre el mismo álbum;
  - con `page.route` para carga, error de carga, `PUBLISH_REQUIREMENTS`, `EDIT_CONFLICT` en operación de fotos, 413/415 por foto, repetida y orden incompleto;
  - S-37: «Quitar» deshabilitado y explicado en la última foto de un álbum publicado;
  - el handoff: `savePublishMissing` en `sessionStorage` antes de navegar → panel visible al cargar, y se consume una sola vez;
  - deja los datos como estaban; espera `{ timeout: 30_000 }` tras cada navegación; **acota cada localizador** a su región, diálogo, hoja o listbox, sin `.first()`/`.last()` de orden.
- Textos en `packages/shared/src/ui-text/album-editor.ts`. Ningún texto de UI en los componentes.
- Puerto 5223 (preview 5423) con `scripts/frontend/dev.sh T23`; ciérralo al terminar. Capturas con `captureShot` de todos los estados de **Evidencia** en 375 y 1280. **Mira cada captura** antes de entregar.
- **Trabaja por bloques con commit y no pares entre ellos** (por ejemplo: carga y datos → fotos: subir, biblioteca, quitar → orden, pie y portada → transiciones y requisitos → conflictos y carreras → móvil → pruebas y evidencia). **No envíes avisos intermedios:** avisa solo al final; «bloqueado» únicamente si necesitas un archivo fuera de alcance, red o un permiso. Si un componente compartido no cubre algo, anótalo y sigue con lo demás antes de bloquear.
- Checkpoint al iniciar y después de cada avance: añade, no reescribas (heredoc entre comillas, `<<'EOF'`); `## Skills` con tabla completa en el último commit.
- Prohibido `package.json`, `pnpm-lock.yaml`, `DESIGN.md`, `AGENTS.md`, `packages/server/**`, `packages/db/**`, el resto de `packages/shared/**` y los componentes de otras tareas (incluida la de álbumes de T22, en curso). Un hueco de la API es un **bloqueo**.
- Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox. No imprimas `.dev.vars` ni cookies.
- Al terminar o bloquearte: `hc send t6g "T23 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T23.md"`.

## Aclaración del coordinador (2026-12-03, tras el bloqueo de 13:08)

- Igual que en T24: el request-id se exige en los errores de las peticiones que hace T23 (álbum, fotos, orden, transiciones). Los errores de subida (413/415/429) los presenta `uploader.svelte` (T11) tal como está, sin request-id: se acepta. No modifiques el uploader ni `api-client`; anótalo en el checkpoint como propuesta.
- La suite completa la corre el coordinador al integrar (la máquina está saturada). Basta con `t23-` completo en verde, `check`, `lint`, `test`, tokens y capturas `--check`.
