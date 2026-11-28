# T01 — Checkpoint de reviewer

- Fecha: 2026-11-28 10:30 CST (America/Mexico_City)
- Feature: 001-api-mvp
- Tarea: T01
- Rol: reviewer
- Estado: hecho
- Rama: `feat/001-t01-db-schema`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T01`
- Commit base: `f626b8b2b1ae8887dc91336ce269396d2726a6e7`
- Último commit: `db374ccf9ab4704461dffce5ad39b019428105c1`
- Terminal Herdr: `t29` · Sesión Codex: `01a222fa-d6e2-7320-90ad-f3900e298abd`

## Avance
- [x] Leídos encargo reviewer/implementer, AGENTS, referencia reviewer, constitución, flujo SDD, spec/plan/tarjeta T01, checkpoint implementer y ADR 0003/0007/0008/0010/0011/0028.
- [x] Worktree y rama coinciden; árbol inicial limpio; Concord registrado y solapamientos resueltos: solo directorio de checkpoints, archivos/worktrees distintos.
- [x] Revisado `f626b8b..HEAD`: 23 archivos dentro de `packages/db/**` (sin package.json), `database.sql` y checkpoint del implementer.
- [x] Dos commits Conventional Commits en español, autor y committer `Draggodeidad <antonioimanol7@gmail.com>`, sin Co-authored-by.
- [x] Comparación propia de migración 0000 con database.sql, lectura de Drizzle y contraste independiente con sqlite3; no se tomó la lista del implementer como evidencia suficiente.
- [x] 56 pruebas D1 y todos los comandos esperados verdes; journal/snapshots y seed verificados.
- [x] Veredicto emitido; sin código editado, commits, push, servidores dev ni subagentes.

## Archivos pendientes (sin commit)
- `specs/001-api-mvp/checkpoints/T01-review.md`: único archivo pendiente; intencionadamente sin commit por el encargo.
- `git diff --exit-code` y `git diff --cached --exit-code`: vacíos; `git status --short` solo muestra este checkpoint.

## Pruebas
| Comando | Resultado | Hora local |
|---------|-----------|------------|
| `pwd; git rev-parse --abbrev-ref HEAD; git status --short` | Worktree/rama correctos; estado inicial limpio | 10:26 CST |
| `pnpm install --frozen-lockfile` | Verde, sin cambios de manifiestos/lockfile | 10:27 CST |
| `pnpm --filter @fo/db test` | 56/56 verdes, D1 real de Miniflare con migraciones reales | 10:27 CST |
| `pnpm db:generate && git status --short packages/db` | No schema changes; status vacío | 10:27 CST |
| `pnpm lint && pnpm typecheck` | Arquitectura/formato/TS verdes; Svelte 0 errores y 0 warnings | 10:28 CST |
| Contraste independiente Python/sqlite3 de referencia y migraciones | 15 tablas equivalentes, 148 columnas, 20 CHECK y 20 FKs; índices con PK/UNIQUE/DESC/collation/partial y datos fijos iguales | 10:28 CST |
| `pnpm db:migrate:local` desde .wrangler ausente | Aplica 0000 y 0001 sin error | 10:28 CST |
| `pnpm db:migrate:local` repetido | No migrations to apply | 10:29 CST |
| `pnpm db:seed` | 3 comandos exitosos | 10:29 CST |
| Lectura SQLite local tras seed | category=3, site_settings=1 (id=1), user=0; post/album/social_link=1 | 10:29 CST |
| Verificación JSON journal/snapshots | 0000/0001 registradas, snapshots encadenados, esquema idéntico en 0001 | 10:29 CST |
| `git diff --check f626b8b..HEAD` | Verde | 10:27 CST |

## Comprobación independiente tabla por tabla

Todas conservan nombre/orden/tipo de columnas, DEFAULT (false/true = 0/1), NOT NULL, PK, UNIQUE/collation, CHECK y FKs/ON DELETE. Los índices explícitos conservan nombres y orden; las UNIQUE de columna usan nombres generados equivalentes. No hay índices parciales en la referencia ni en 0000; el contraste independiente también verifica este atributo.

| Tabla | Columnas | Índices explícitos de referencia conservados (además de PK/UNIQUE) | CHECK | FK / ON DELETE |
|-------|----------|------------------------------------------------------------------|-------|----------------|
| user | 13 | —; email UNIQUE NOCASE | email_verified, role, banned, two_factor_enabled, must_change_password | — |
| session | 9 | idx_session_user_id | — | user_id CASCADE; impersonated_by SET NULL |
| account | 13 | idx_account_user_id; uq_account_provider(provider_id, account_id) | — | user_id CASCADE |
| verification | 6 | idx_verification_identifier | — | — |
| two_factor | 4 | idx_two_factor_user_id | — | user_id CASCADE |
| rate_limit | 4 | —; key UNIQUE | — | — |
| media | 13 | idx_media_created_at(created_at DESC) | mime_type, size_bytes, width, height | uploaded_by SET NULL |
| category | 6 | —; slug UNIQUE | — | — |
| post | 17 | idx_post_status_published; idx_post_category_published; idx_post_featured (published_at DESC en los tres) | status, is_featured, published_at | category_id RESTRICT; cover_media_id/author_id/updated_by SET NULL |
| post_slug_redirect | 3 | idx_post_slug_redirect_post | — | post_id CASCADE |
| album | 13 | idx_album_status_published(status, published_at DESC) | status, published_at | cover_media_id/created_by/updated_by SET NULL |
| album_photo | 5 | idx_album_photo_order(album_id, sort_order); idx_album_photo_media | — | album_id/media_id CASCADE; PK compuesta preservada |
| social_link | 9 | idx_social_link_visible_order(is_visible, sort_order) | platform, url, is_visible | — |
| site_settings | 23 | — | id = 1 | hero_media_id/about_media_id/default_og_media_id/updated_by SET NULL |
| audit_log | 10 | idx_audit_log_created(created_at DESC); idx_audit_log_entity(entity_type, entity_id); idx_audit_log_user(user_id, created_at DESC) | action, entity_type | user_id SET NULL |

## Otras comprobaciones
- S-7 presente en Drizzle, 0000 y database.sql: INTEGER NOT NULL DEFAULT 0 (false equivalente) y CHECK IN (0,1). D1 rechaza 2 y devuelve false por Drizzle con valor inicial.
- P-2: una migración inicial con 15 tablas. No existían migraciones en el commit base; no se modifica una migración anterior del repo.
- 0001 inserta exactamente las categorías Noticia/Comunicado/Actualización con IDs/slugs/orden de database.sql y site_settings id=1; coherentes con PROYECTO §9 y D-A9. Journal completo y db:generate estable.
- createDb(d1) crea la instancia a partir del binding recibido y no conserva estado global; exporta tablas, schema y tipo Database desde @fo/db.
- Fechas de aplicación/auth usan timestamp_ms y updated_at tiene $onUpdate donde corresponde. rate_limit.last_request conserva número como contrato técnico de rate limiting; no se convierte a Date.
- La integración lee/aplica las migraciones reales con readD1Migrations/applyD1Migrations; compara las 15 tablas con una base de referencia; rechaza los 20 CHECK, incluido post/album publicado sin published_at; prueba FKs inexistentes, RESTRICT/CASCADE/SET NULL, correo NOCASE y PK compuesta. También prueba fechas y demo repetible sin sobrescritura.
- Seed solo inserta post, album y social_link de demostración; ningún usuario, credencial ni secreto real. No se encontraron secretos en el diff/checkpoint/commits revisados.
- No se crean endpoints ni entradas HTTP: Zod, requireRole y matriz anon/editor/admin no aplican a esta tarea. No hay imports entre repositories; arquitectura verificada por lint. TS estricto, sin any explícito.

## Hallazgos

Sin hallazgos bloqueantes ni menores.

- **nota — database.sql:40** (y las otras 13 PK simples): `NOT NULL` fortalece el diseño original; una PK TEXT original admitía NULL. Reproducción realizada en dos bases SQLite: insertar user con id NULL funciona con `git show f626b8b:database.sql` y falla con NOT NULL constraint failed en la migración. Es aceptable: coincide con .primaryKey() de Drizzle, mantiene equivalente la referencia actual y está permitido como discrepancia documentada en el encargo. La PK INTEGER de ajustes ya autogenera identidad, por lo que el NOT NULL explícito no cambia el resultado de insertar NULL. Corrección sugerida: ninguna requerida. Fuera de esta normalización y S-7, no hay otros cambios en database.sql.

## Incidencias de verificación
- El entorno rechazó `rm -rf apps/web/.wrangler` antes de ejecutarlo. Alternativa segura: mover el estado anterior a `/tmp/fo-t01-review-wrangler-a_qosqrr/previous-state`; después migrar con .wrangler ausente. El estado nuevo de prueba queda local/ignorado, sin cambios tracked. No se requiere aprobación ni acción adicional.
- La primera consulta auxiliar a SQLite local asumía una sola base y encontró también metadata.sqlite. Se excluyó ese archivo técnico y se repitió la consulta: verificación verde. No fue un fallo del producto.
- El pool emite aviso de cambio de nombre de paquete; las 56 pruebas pasan con la versión fijada. No se requiere cambiar dependencias en T01.
- Integración HTTP con Better Auth corresponde a T05; no se ejecuta un flujo de autenticación ni verificación remota en este encargo de esquema.

## Bloqueo
ninguno

## Veredicto
**aprobado** — CA-2, S-7, P-2 y D-A9 verificados dentro del alcance.

## Comunicación
- 2026-11-28 10:31 CST (America/Mexico_City): `hc send t1y "T01 reviewer aprobado: specs/001-api-mvp/checkpoints/T01-review.md"` enviado con éxito; Herdr devolvió started=true, status=working.

## Siguiente acción
Coordinador: verificar este checkpoint y los commits `3ad67b6` y `db374cc`; integrar la rama en serie según docs/sdd-workflow.md §7 y ejecutar la validación integrada. Mantener integración a main mediante PR.
