# Encargo T06 — reviewer

- Feature: 001-api-mvp
- ID: T06
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `35b6795fba87a864437209c29de36ac2cbc9a86d`
- Rama: `feat/001-t06-public-read`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T06`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T06**), `docs/constitution.md`, `docs/adr/README.md` y los ADR que apliquen, encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T06-implementer.md`, checkpoint del implementer `specs/001-api-mvp/checkpoints/T06.md`
- Alcance de edición (únicos archivos permitidos):
  - `specs/001-api-mvp/checkpoints/T06-review.md`
- Pruebas esperadas:
  - `pnpm --filter @fo/server test -- public && pnpm --filter @fo/server test && pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T06-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t1y`

## Tarea

Revisa el diff `35b6795..HEAD` de `feat/001-t06-public-read` contra la tarjeta T06, **CA-8** (spec §Contrato de lectura pública; ADR-0009, ADR-0025; P-8), el plan
y la constitución. No edites código ni hagas commits. Si ya hay `pnpm install` hecho, corre igualmente
`pnpm install --frozen-lockfile` al empezar.

Comprueba en particular:
1. Las funciones del contrato existen con esas firmas: `getHome`, `listPublishedPosts({page, categorySlug?})` (12 por página), `getPostBySlug` (`post`/`redirect`/`null`), `listPublishedAlbums`, `getAlbumBySlug`, `getSiteSettings`, `getPrivacyNotice`, `listVisibleSocialLinks`, `listSitemapEntries`, `listRssItems`.
2. **Solo publicado**: cada consulta filtra `status = 'published'` (y redes `visible`); borradores y archivados nunca aparecen, tampoco en relacionadas, home, sitemap, RSS, redirecciones (¿un slug anterior que apunta a una nota ya no publicada?) ni fotos de álbum. Busca consultas que olviden el filtro.
3. Home: destacada más reciente y 6 recientes (¿la destacada se repite en las recientes? valora contra D-A7/PROYECTO §4); últimos álbumes; redes visibles en orden.
4. Relacionadas: misma categoría, publicadas, sin la actual, máx. 3; orden `published_at DESC`.
5. DTOs públicos (`schemas/public.ts`) sin `content_json` ni IDs de autor; URLs de medios vía `mediaUrl`; fechas ISO.
6. Capas: `public-service` → `public-repository`; los medios vía `getMediaByIds` del servicio de media, sin importar repositorios ajenos; `ReadCache` inyectada y la implementación inicial no cachea; sin estado global de módulo.
7. Paginación con `page` inválida (0, negativa, enorme) y `categorySlug` inexistente se comportan de forma segura.
8. Alcance: solo `modules/{posts,albums,settings,social}/public-*.ts`, `src/public/**`, `packages/shared/src/schemas/public.ts`, `test/public/**`, `docs/api/public.md`.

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
- Al terminar: `hc send t1y "T06 reviewer <veredicto>: specs/001-api-mvp/checkpoints/T06-review.md"`.
