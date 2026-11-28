# Encargo T03 — reviewer

- Feature: 001-api-mvp
- ID: T03
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `0cce45fd68c6ac958543f908fc8c173a56dba0e0`
- Rama: `feat/001-t03-content`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T03`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T03**), `docs/constitution.md`, `docs/adr/README.md` y los ADR que apliquen, encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T03-implementer.md`, checkpoint del implementer `specs/001-api-mvp/checkpoints/T03.md`
- Alcance de edición (únicos archivos permitidos):
  - `specs/001-api-mvp/checkpoints/T03-review.md`
- Pruebas esperadas:
  - `pnpm --filter @fo/shared test && pnpm --filter @fo/server test -- content` → verde
  - `pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T03-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t1y`

## Tarea

Revisa el diff `0cce45f..HEAD` de `feat/001-t03-content` contra la tarjeta T03, **CA-4** (S-10; ADR-0018, ADR-0019, ADR-0020; constitución III.1 y III.4), el plan
y la constitución. No edites código ni hagas commits. Si ya hay `pnpm install` hecho, corre igualmente
`pnpm install --frozen-lockfile` al empezar.

Comprueba en particular:
1. Esquema **estricto** de lista cerrada: solo `doc`, `paragraph`, `heading` (2|3), `bold`, `italic`, `underline`, `link`, `bulletList`, `orderedList`, `listItem`, `blockquote`, `horizontalRule`, `image` `{mediaId, caption?}`, `embed` `{provider,id,url}`, `text`, `hardBreak`. Rechaza HTML, nodos/marcas desconocidos y atributos extra. Límites de profundidad y tamaño efectivos (prueba un documento muy profundo y uno muy grande).
2. `link.href` solo `https:`, `http:`, `mailto:`; prueba variantes de `javascript:` (mayúsculas, espacios, entidades, `\tjavascript:`, `data:`, `vbscript:`), URLs relativas y protocolos raros.
3. `parseEmbedUrl` para YouTube, X, Facebook (S-10), Instagram y TikTok: una válida y una inválida por plataforma; host spoofing (`youtube.com.evil.com`, `evil.com/youtube.com/...`, `@`); mensaje exacto "Esta URL no es de una plataforma permitida". El nodo `embed` valida coherencia `provider`/`id`/`url`.
4. `renderContent`: escapa **todo** texto y atributo (`<script>`, comillas, `&`); `href` escapado; enlaces externos con `rel` seguro; imágenes con `width`/`height`/`alt`/`srcset` 400w y 1920w desde el resolver; `caption` escapado; medio inexistente en el resolver tratado de forma segura; embeds como fachada sin `<script>` ni `<iframe>`, miniatura `i.ytimg.com` para YouTube con id escapado.
5. Contrato S-9: el nodo imagen serializado contiene literalmente `"mediaId":"<id>"`; `collectMediaIds` correcto (anidados, duplicados).
6. Render escrito a mano, sin DOM ni `@tiptap/html` (ADR-0019); sin `any`; capas (shared no importa server).
7. `docs/api/content.md` coherente con el código y con ejemplos JSON → HTML.
8. Alcance: solo `packages/shared/src/content/**`, `packages/shared/test/content*.test.ts`, `packages/server/src/content/**`, `packages/server/test/content/**`, `docs/api/content.md`.

Revisión general obligatoria: alcance (solo archivos de la tarjeta + su checkpoint); capas
`routes → service → repository → db` y ningún módulo importa el repository de otro; Zod en toda
entrada; `requireRole` en cada `/api/admin/*` y prueba de permisos sin sesión / editor / admin
cuando la tarea crea endpoints; TypeScript estricto sin `any`; secretos fuera de código, logs,
checkpoints y commits; Conventional Commits con identidad del usuario y sin `Co-authored-by`.

Cada hallazgo con severidad (`bloqueante` | `menor` | `nota`), archivo:línea, qué falla, cómo
reproducirlo y corrección sugerida. Sin hallazgos inventados; si no puedes verificar algo, dilo.
Veredicto: `aprobado` | `cambios`.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar y al terminar.
- Sin subagentes, sin push, sin commits, sin editar nada salvo tu checkpoint. No levantes servidores dev. Deja `git status` limpio salvo tu checkpoint.
- Al terminar: `hc send t1y "T03 reviewer <veredicto>: specs/001-api-mvp/checkpoints/T03-review.md"`.
