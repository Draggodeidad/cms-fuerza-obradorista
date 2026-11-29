# T20a — Checkpoint de reviewer

- Fecha: 2026-11-28 18:04 CST (America/Mexico_City)
- Feature: 001-api-mvp
- Tarea: T20a
- Rol: reviewer
- Estado: hecho
- Rama: `feat/001-t20a-audit-builders`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T20a`
- Commit base: `304e7a4`
- Último commit revisado: `9d0a9933a62f69fd50270e9ff2dc80a354c409f1`
- Terminal Herdr: `t43` · Coordinador: `t1y` · Sesión Codex: `01a2249b-3805-7353-80e9-4fb91a175f4b`; Concord: `codex:7f9c42e7`.

## Avance

- [x] Encargo reviewer/implementer, AGENTS, skills sdd/local-dates, referencia reviewer, constitución, flujo SDD, índice ADR y checkpoints T20a/PLAN2 leídos.
- [x] Contrastados T20a, CA-19 (parte builders), diseño del plan y ADR-0003/0007/0008/0024/0028.
- [x] Worktree/rama correctos; estado inicial limpio. Concord registrado; solapamiento T24-review solo por directorio, archivos distintos en worktrees distintos, sin conflicto.
- [x] Instalación congelada, prueba dirigida, suite completa, lint/typecheck y comprobaciones SDD verdes.
- [x] Revisados alcance, commits, capas, parámetros SQL, tipos, limpieza de trigger y documentación.
- [x] Revisión terminada sin cambios de código ni commits; pendiente únicamente este checkpoint.

## Archivos pendientes (sin commit)

- Solo `specs/001-api-mvp/checkpoints/T20a-review.md` (archivo nuevo del reviewer).
- Sin cambios en código, servicios de dominio, migraciones, dependencias, lockfile, ADR, tablero ni checkpoint del coordinador. Sin subagentes, servidores dev, commits ni push.

## Pruebas

Horas locales CST, America/Mexico_City.

| Comando | Resultado | Hora |
|---------|-----------|------|
| `pwd`, `git rev-parse --abbrev-ref HEAD`, `git status --short` | Worktree/rama correctos; limpio al iniciar | 18:01 CST |
| `pnpm install --frozen-lockfile` | Verde; sin cambios de dependencias/lockfile | 18:01 CST |
| `pnpm --filter @fo/server exec tsx -e …` (inspección `.toSQL()` de ambas variantes) | Orden correcto, diez parámetros y fecha en ms | 18:02 CST |
| `pnpm --filter @fo/server test -- audit-atomic` | Verde: 1 archivo, 8 pruebas, 5.19 s | 18:02 CST |
| `pnpm lint && pnpm typecheck` | Verde: arquitectura, formato y TS; Svelte 0 errores/avisos | 18:03 CST |
| `pnpm --filter @fo/server test` | Verde: 23 archivos, 1016 pruebas, 29.44 s | 18:03 CST |
| `scripts/sdd/check.sh` | Verde: estructura SDD completa | 18:03 CST |
| `git diff --check 304e7a4..HEAD`, `git diff --check` | Verde | 18:03 CST |

## Evidencia de revisión

1. **Columnas y conversiones.** Se inspeccionó `.toSQL()` de builders reales con Drizzle instalado 0.45.4, sin ejecutar SQL en esa inspección. Ambas variantes usan el orden del esquema `packages/db/src/schema/audit.ts`: `id`, `user_id`, `user_email`, `action`, `entity_type`, `entity_id`, `summary`, `metadata`, `ip_address`, `created_at`. La condicional genera:

   ```sql
   insert into "audit_log" ("id", "user_id", "user_email", "action", "entity_type", "entity_id", "summary", "metadata", "ip_address", "created_at")
   select ? as "id", ? as "user_id", ? as "user_email", ? as "action", ? as "entity_type", ? as "entity_id", ? as "summary", ? as "metadata", ? as "ip_address", ? as "created_at"
   from (SELECT 1) where changes() > 0
   ```

   Parámetros observados: UUID v7, `review-actor`, `review@example.test`, `update`, `social_link`, `review-link`, `review-summary`, JSON serializado, `192.0.2.1`, `1700000000123`. No hay interpolación textual de entradas. El `.from` es constante, sin lectura de la entidad. El test ganador lee la fila condicional y verifica userId/email/entityId/summary/metadata/IP/fecha, comprueba ID v7 y lee `created_at` crudo como milisegundos. Omite dos aserciones explícitas (H1).

2. **Semántica D1.** Las ocho pruebas pasan mediante `@cloudflare/vitest-pool-workers`, binding D1 local y migraciones reales (`test/helpers/db.ts`, `test/setup.ts`, `vitest.config.ts`); sin SQLite simulado ni binding remoto. Cubren builder diferido/incondicional, UPDATE ganador, UPDATE cero filas con/sin INSERT exitoso anterior, DELETE repetido, rollback de varias escrituras por fallo de auditoría, falso positivo por DML intermedio y carrera SQL tipo último admin con un ganador y un evento asociado. Las dos tuplas de la carrera están construidas antes de enviar los batches con Promise.all.

3. **Atomicidad y trigger.** El trigger de prueba se crea solo en el test y se elimina en `finally` (`audit.test.ts:202–224`); ninguna migración cambió. La prueba comprueba restauración de la fila y ausencia del INSERT anterior y de auditoría al abortar. La garantía de secuencia y rollback también se contrastó con la [documentación oficial de D1, batch](https://developers.cloudflare.com/d1/worker-api/d1-database/#batch). Solo se ejecutó D1 de Miniflare; D1 remoto no verificado.

4. **Tipos y compatibilidad.** `repository.insert` tiene un único consumidor de producción: `auditInsert`. `$inferSelect` exige la fila completamente preparada, lo cual es correcto aquí: el servicio genera ID/fecha, suministra actor/acción/entidad y normaliza campos opcionales a null. `$inferInsert` permitiría omitir fecha y otros campos, pero el SELECT parametrizado necesita valores explícitos. Ambas ramas devuelven el mismo `SQLiteInsertBase` inferido, compatible con `BatchItem<'sqlite'>`; typecheck incluye los tests y valida tuplas mixtas `[UPDATE RETURNING, audit]`, incluida la tupla readonly `as const` de la carrera. No se introducen `any` ni casts de escape. `record` sigue siendo async `Promise<void>` y espera la variante incondicional; core/auth/users pasan en la suite completa sin modificar sus contratos.

5. **Documentación.** `docs/api/audit.md` describe batch, adyacencia de changes(), DELETE, cero filas, límite D1/R2 y riesgo aceptado de Better Auth/users, coherente con ADR-0024. Aclara que T20a introduce builders y T20b–T20e migran los servicios; no afirma haber completado CA-19 en dominios.

6. **Guardas generales.** Los cinco archivos de `304e7a4..HEAD` están dentro del alcance del implementer (incluido su checkpoint). Service prepara el evento y repository construye SQL; sin imports de repositorios ajenos ni nuevas entradas/endpoints, por lo que Zod y permisos nuevos no aplican. Lint verifica capas; las regresiones existentes de permisos siguen verdes. No se encontraron secretos reales añadidos. Los commits `5385b51` y `9d0a993` usan Conventional Commits en español y autor/committer `Draggodeidad <antonioimanol7@gmail.com>`, sin `Co-authored-by`.

## Hallazgos

- **H1 — menor** · `packages/server/test/audit-atomic/audit.test.ts:105`: la fila insertada por la variante condicional no tiene aserciones explícitas para `action` y `entityType`; la comparación parcial omite ambos. **Reproducción:** ejecutar la prueba dirigida y revisar el `toMatchObject` de la prueba ganadora (líneas 105–113): pasa sin comparar esos dos campos con la entrada `update`/`social_link`; las otras aserciones de esa prueba tampoco los comparan. **Corrección sugerida:** agregar `action: 'update'` y `entityType: 'social_link'` a esa aserción para cubrir los diez campos requeridos por el encargo. El SQL actual observado sí mapea ambos correctamente; es una carencia menor de cobertura, sin fallo funcional demostrado.
- Ningún hallazgo bloqueante.

## Veredicto

**aprobado**. T20a cumple el diseño de builders y las pruebas requeridas están verdes; queda H1 como mejora menor de cobertura explícita. La aprobación se limita a T20a y no declara completadas T20b–T20f ni todo CA-19.

## Bloqueo

Ninguno.

## Siguiente acción

Coordinador `t1y`: verificar H1 y decidir su ajuste menor; integrar T20a mediante el flujo SDD. Checkpoint comunicado mediante `hc send t1y` al cerrar.
