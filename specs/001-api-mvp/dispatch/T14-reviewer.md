# Encargo T14 — reviewer

- Feature: 001-api-mvp
- ID: T14
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `3281efa75f8a2b10a4c7843fb8c743b5d2122b90`
- Rama: `feat/001-t14-settings`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T14`
- Documentos (solo lectura): `specs/001-api-mvp/spec.md`, `specs/001-api-mvp/plan.md`, `specs/001-api-mvp/tasks.md` (tarjeta **T14**), `docs/constitution.md`, `docs/adr/README.md` y los ADR que apliquen, encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T14-implementer.md`, checkpoint del implementer `specs/001-api-mvp/checkpoints/T14.md`
- Alcance de edición (únicos archivos permitidos):
  - `specs/001-api-mvp/checkpoints/T14-review.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && pnpm --filter @fo/server test -- settings && pnpm --filter @fo/server test && pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T14-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t1y`

## Tarea

Revisa el diff `3281efa..HEAD` de `feat/001-t14-settings` contra la tarjeta T14, **CA-16** (ADR-0018, ADR-0019), el plan
y la constitución. No edites código ni hagas commits. Si ya hay `pnpm install` hecho, corre igualmente
`pnpm install --frozen-lockfile` al empezar.

Comprueba en particular:
1. `GET · PUT /api/admin/settings` solo admin; prueba de permisos sin sesión/editor/admin.
2. Zod completo de todos los campos de `site_settings` (`database.sql`); el cliente no envía HTML: quiénes somos y privacidad como contenido T03 con HTML generado en servidor (`renderContent` + `getMediaByIds`).
3. Medios referidos (hero, about, OG…) deben existir.
4. `hero_cta_url`: `https://` o ruta relativa que empiece por `/` sin `//` (prueba `javascript:`, `//evil.com`, `/\\evil.com`, `http://`).
5. `PUT` con `updatedAt` viejo → 409 `EDIT_CONFLICT` atómico.
6. DTO agrupado `hero`, `about`, `contact`, `privacy`, `seo`, con medios como `MediaItem`.
7. Bitácora `update site_settings`; sin datos sensibles en `metadata`.
8. Coherencia con la lectura pública de T06 (`getSiteSettings`, `getPrivacyNotice`).
9. Alcance: `modules/settings/{routes,service,repository}.ts`, `schemas/settings.ts`, `test/settings/**`, `docs/api/settings.md`.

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
- Al terminar: `hc send t1y "T14 reviewer <veredicto>: specs/001-api-mvp/checkpoints/T14-review.md"`.
