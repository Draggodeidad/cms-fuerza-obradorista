# Encargo T12 — implementer

- Feature: 004-frontend-mvp
- ID: T12 (Editor de contenido Tiptap)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `BASE_AL_DESPACHAR`
- Rama: `feat/004-t12-editor`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T12`
- Documentos (solo lectura): `specs/004-frontend-mvp/spec.md`, `plan.md` (§Diseño, §CSP, §Dependencias, §Pruebas, §Protocolo de diseño en tres capas, §Propiedad de archivos, §Riesgos «Peso del editor»), tarjeta T12 (abajo), `docs/constitution.md`, `docs/api/content.md`, `docs/api/media.md` (`GET /api/admin/media/:id`), `docs/api/posts.md` (`PUBLISH_REQUIREMENTS`), `packages/shared/src/content/schema.ts` y `embeds.ts`, `apps/web/AGENTS.md`, `DESIGN.md`, `docs/frontend/inventario-pantallas.md` (P-04 completa, P-10 en lo que toca al editor, §Componentes compartidos: editor, diálogo de enlace, diálogo de embed, selector de imagen), `docs/frontend/skills.md`, `docs/frontend/herramientas.md`
- Alcance de edición (únicos archivos permitidos; si necesitas otro, bloqueo):
  - `apps/web/src/lib/components/admin/editor/**`
  - `packages/shared/src/ui-text/editor.ts`
  - `apps/web/src/routes/dev/ui/sections/t12-*.svelte` (el catálogo la carga sola por `import.meta.glob`)
  - `apps/web/e2e/t12-*.e2e.ts`
  - `apps/web/e2e/shots/t12.shots.ts`
  - `specs/004-frontend-mvp/evidence/T12/**`
  - `specs/004-frontend-mvp/checkpoints/T12.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && scripts/frontend/dev-env.sh T12`
  - `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test && scripts/frontend/check-tokens.sh && FO_TASK=T12 pnpm --filter @fo/web test:e2e t12- --workers=4 && scripts/frontend/screenshots.sh T12 && scripts/frontend/screenshots.sh T12 --check && node scripts/frontend/bundle-budget.mjs && grep -q '^## Skills' specs/004-frontend-mvp/checkpoints/T12.md`
  - `FO_TASK=T12 pnpm --filter @fo/web test:e2e --workers=4` (suite completa, una vez al final) · `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T12.md` (plantilla `specs/_templates/checkpoint-worker.md`, más `## Skills`)
- Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

#### T12 — Editor de contenido Tiptap
- **Objetivo:** escribir con la lista cerrada y ver cómo quedará.
- **Rama:** `feat/004-t12-editor` · **Tanda:** 6 · **Tamaño:** L · **Puerto:** 5212 (`preview` 5412)
- **Depende de:** T07, T11
- **Inventario:** C-06, C-07, C-08
- **Criterios:** CA-39, CA-56, CA-57
- **Alcance:** `apps/web/src/lib/components/admin/editor/**`, `packages/shared/src/ui-text/editor.ts`.
- **Entregable:**
  - Editor de `@tiptap/core` sin HTML de salida, con la lista exacta de nodos y marcas; nodos `image` (resuelve `mediaId` por API, pie) y `embed` (fachada T07 y «Probar»).
  - Barra fija accesible (H2, H3, negrita, cursiva, subrayado, enlace, listas, cita, separador, imagen, insertar publicación, deshacer y rehacer); móvil sobre el teclado.
  - Limpieza al pegar (Word, WhatsApp, web); diálogos de enlace (`linkHrefSchema`) y embed (`embedUrlSchema`); límites de `contentDocumentSchema` con aviso.
  - Carga diferida del módulo.
- **Skills:** Taste Skill e Impeccable · **Emil Kowalski** (hay interacción o movimiento). Rutas en `docs/frontend/skills.md`; registro en `## Skills`.
- **Evidencia:** vacío, documento completo, barra móvil, diálogo de enlace con error, embed inválido, imagen con pie, imagen que ya no existe.
- **Verificación:** VB con `t12`/`T12`.
- **Riesgos:** Ida y vuelta del JSON; `injectCSS: false` y CSP; IME y autocorrector en móvil; tamaño del chunk.

## Criterios de aceptación (texto de spec.md)

- **CA-39 (C-06, C-07, C-08 · T12)** — Editor con la lista cerrada; lo que produce pasa `contentDocumentSchema`; pegar de Word o WhatsApp limpia el formato; enlace y embed validados; imagen por `mediaId` con pie; ningún HTML sale del cliente. · Verificación: VB con `t12` (incluye prueba de ida y vuelta del JSON).
- **CA-43** — Solo tokens de `DESIGN.md`. · `scripts/frontend/check-tokens.sh`.
- **CA-44** — axe sin violaciones (WCAG 2.2 A/AA) en todas las pantallas y sus diálogos. · `pnpm --filter @fo/web test:e2e --grep @axe`.
- **CA-56** — El checkpoint del implementer registra Taste Skill, Impeccable y, si hay interacción o movimiento, Emil Kowalski: procedimientos, hallazgos corregidos y descartados con motivo (`AGENTS.md` §5). El review trae su propia pasada. · Sección `## Skills` en `checkpoints/TNN.md` y `TNN-review.md` (`grep -q '^## Skills'`).
- **CA-57** — Capturas de 375px y 1280px, y de los estados de la tarjeta, en `specs/004-frontend-mvp/evidence/TNN/`. · `scripts/frontend/screenshots.sh TNN --check`.

## Instrucciones

- **Antes de escribir código**, lee completos: `apps/web/AGENTS.md` (no se carga solo), `DESIGN.md`, las secciones citadas, `docs/frontend/skills.md`, `docs/frontend/herramientas.md`, `/home/dragodeidad/.agents/skills/design-taste-frontend/SKILL.md`, `/home/dragodeidad/.agents/skills/impeccable/SKILL.md` con `reference/craft-floor.md`, `reference/audit.md` y `reference/critique.md`, y `/home/dragodeidad/.agents/skills/emil-design-eng/SKILL.md`. Aplica solo lo que `docs/frontend/skills.md` marca como aplicable (sin gates, paletas, kits, `.taste-skill/` ni subagentes). Si una skill contradice `DESIGN.md` o `AGENTS.md`, ganan estos; la sugerencia queda como propuesta en el checkpoint.
- **Protocolo AGENTS.md §5** con autorrevisión y registro en `## Skills`.
- **Quién lo usa:** T20 (cuerpo de la nota, P-04) y T26 (`about.contentJson` y `privacy.contentJson`, P-10). Diseña la API pública pensando en los dos y documéntala en la cabecera del componente:
  - valor de entrada y salida como `ContentDocument` (`bind:value` u `onchange(doc)`), nunca HTML;
  - `id`, etiqueta accesible y `aria-describedby` para el error que pase el consumidor;
  - estado de validez contra `contentDocumentSchema` expuesto al consumidor (para deshabilitar «Guardar» y mostrar el mensaje del inventario);
  - destino de foco para los requisitos de T14: cada nodo `image` del documento debe poder enfocarse por un `id` estable derivado de `mediaId` (por ejemplo `${id}-image-${mediaId}`), porque `Requirements` de T14 resuelve `contentJson.images.altText` con `mediaId` a un id enfocable. Exporta la función que construye ese id;
  - `userId`/`isAdmin` para pasarlos al selector de T11.
- **Lista cerrada** (`contentDocumentSchema`, inventario P-04): nodos `paragraph`, `heading` (2 y 3), `bulletList`, `orderedList`, `listItem` (empieza con párrafo), `blockquote`, `horizontalRule`, `image` (`mediaId`, `caption` ≤ 2000), `embed` (`provider`, `id`, `url`), `text`, `hardBreak`; marcas `bold`, `italic`, `underline`, `link`. Configura `Starter-kit` desactivando todo lo demás (código, bloque de código, tachado, H1/H4–H6, etc.) para que el esquema de ProseMirror **no pueda** representar nada fuera de la lista. Prueba unitaria: cada nodo y marca del esquema de ProseMirror está en la lista y viceversa.
- **Ida y vuelta del JSON (riesgo principal):** `demoDocument` de `$lib/content/demo-source.ts` (T07) y documentos límite cargan y vuelven a salir iguales (`getJSON()` normalizado) y pasan `contentDocumentSchema`. Si Tiptap añade atributos por defecto (por ejemplo `textAlign`, `start` en listas o `level`), normalízalos a la forma del esquema antes de entregarlos. Vitest con esos casos.
- **Pegar:** de Word (HTML con `mso-*`, `<o:p>`, estilos), de WhatsApp (texto plano con saltos, `*negrita*` se queda como texto) y de una web cualquiera (tablas, `<span style>`, scripts, imágenes remotas). Resultado: solo nodos y marcas de la lista; nada de estilos, imágenes remotas ni HTML que salga del cliente. Prueba con `ClipboardEvent` sintético o `page.evaluate` y los tres casos.
- **Diálogos** (T09 para la estructura): enlace con `linkHrefSchema` y su mensaje exacto; insertar publicación con `embedUrlSchema` (deduce `{ provider, id, url }`), mensaje «Esta URL no es de una plataforma permitida» y botón «Probar» que muestra la fachada de T07 (`$lib/content/embed-facade.ts`) en el diálogo.
- **Imagen:** «Imagen» abre el selector de T11 (`media-picker`, una imagen); el nodo guarda solo `mediaId` y `caption`. Para mostrarla, resuelve el `MediaItem` con `GET /api/admin/media/:id` (con caché por id dentro del editor). Si responde 404, muestra un marcador «La imagen ya no existe» con acción para quitarla o reemplazarla; nunca una imagen rota. Si el medio no tiene `altText`, márcalo en el nodo (es requisito para publicar) con acción para editarlo (`media-edit` de T11). El pie se edita en el nodo, con límite y contador.
- **Límites:** `MAX_CONTENT_BYTES`, `MAX_CONTENT_DEPTH`, `MAX_CONTENT_NODES`, `MAX_TEXT_LENGTH` y `MAX_CAPTION_LENGTH` de `schema.ts`: aviso visible antes de llegar (por ejemplo al 90 %) y el mensaje del inventario al pasarse. No dupliques los números.
- **Barra:** fija y accesible (`role="toolbar"`, flechas entre botones, un solo tabulador de entrada, `aria-pressed` en marcas, nombres accesibles). En móvil, pegada sobre el teclado (`visualViewport`; mira cómo lo hace `admin/shell/page-header.svelte`) con desplazamiento horizontal y objetivos ≥ 44 px. Deshacer y rehacer deshabilitados cuando no aplican.
- **CSP:** `injectCSS: false`. Los estilos que ProseMirror necesita (selección, `white-space: pre-wrap`, cursor de huecos) van en tu CSS con tokens. El contenido editado se ve como la lectura de T07 (`article-view.svelte`): misma tipografía y ritmo, sin copiar su archivo. Prueba E2E sin violaciones de CSP (`e2e/fixtures/csp.ts`).
- **Carga diferida:** el módulo del editor (Tiptap y ProseMirror) se importa con `import()` al montar. Tiptap nunca entra en rutas públicas: `node scripts/frontend/bundle-budget.mjs` en verde. Anota el tamaño del chunk en el checkpoint.
- **Móvil:** IME y autocorrector (no rompas la composición: nada de transformar texto en `keydown` durante `isComposing`); prueba básica de escritura en el proyecto móvil.
- Demo en `/dev/ui` (`t12-*.svelte`) con: vacío, documento completo, imagen con pie, imagen inexistente, embed, y un botón que muestre el JSON resultante para las pruebas.
- E2E y capturas: los estados de la evidencia de la tarjeta, más límite cercano y pegado limpio. Espera `{ timeout: 30_000 }` tras cada navegación (Vite compila en frío).
- Puerto 5212 (preview 5412) con `scripts/frontend/dev.sh T12`; ciérralo al terminar. Capturas con `captureShot`. **Mira cada captura** en 375 y 1280 antes de entregar.
- **Trabaja por bloques con commit y no pares entre ellos.** Avisa solo al final; «bloqueado» únicamente si necesitas un archivo fuera de alcance, red o un permiso. Si una prueba falla, busca primero la causa en tu propio diff.
- Checkpoint al iniciar y después de cada avance: añade, no reescribas; `## Skills` con tabla completa en el último commit.
- Prohibido `package.json`, `pnpm-lock.yaml`, `DESIGN.md`, `AGENTS.md`, `packages/server/**`, `packages/db/**` y el resto de `packages/shared/**`. Un hueco de la API es un **bloqueo**.
- Commits locales acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar.

## Reglas
- Sigue `AGENTS.md` (raíz) y la referencia de tu rol. Sin subagentes, sin push, sin editar fuera del alcance. No cambies permisos ni sandbox. No imprimas `.dev.vars` ni cookies.
- Al terminar o bloquearte: `hc send t6g "T12 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T12.md"`.
