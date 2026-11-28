# ADR-0007 — Drizzle es la fuente de verdad del esquema; migraciones con drizzle-kit

- Estado: aceptada
- Fecha: 2026-11-26
- Decidida por: usuario (`PROYECTO.md` §6, §9.4)
- Fuentes: `PROYECTO.md` §9.3, §9.4, §14 (SQL) · `database.sql` · constitución II.6

## Contexto

`database.sql` es el diseño de referencia, ya validado en SQLite. Hace falta
un esquema tipado de punta a punta, migraciones revisables y una forma segura
de evolucionar la BD en tres entornos (ADR-0006).

## Decisión

- El esquema vive en `packages/db/src/schema/*.ts` (Drizzle ORM) y es **la fuente de verdad**. `database.sql` se mantiene equivalente y se actualiza en el mismo cambio.
- `drizzle-kit generate` produce las migraciones SQL, que se revisan en el PR. Se aplican con `wrangler d1 migrations apply`: local → staging → producción.
- **Nunca se edita una migración ya aplicada.** Los cambios destructivos van en dos pasos: primero se agrega lo nuevo y se migran los datos; después se borra lo viejo.
- Las tablas de Better Auth se comparan con `@better-auth/cli generate`. En sus columnas manda la librería.
- Los datos fijos (las 3 categorías y la fila `site_settings` con `id = 1`) llegan por una **migración de datos**, para que existan en todos los entornos, también en las pruebas.
- Solo consultas parametrizadas vía Drizzle; nunca SQL concatenado.

## Alternativas descartadas

- **Migraciones SQL escritas a mano sin ORM:** sin tipos derivados del esquema.
- **Prisma:** más pesado en Workers, cliente generado y soporte de D1 por adaptador.
- **Kysely:** buen *query builder*, pero sin esquema como fuente de verdad ni generador de migraciones.

## Consecuencias

- Los tipos de fila se infieren del esquema; no se escriben a mano.
- `pnpm db:generate` sin cambios es una verificación: si genera algo, el esquema y la migración divergieron.

## Verificación

CA-2 de la feature 001: `pnpm db:generate && git diff --exit-code packages/db`.
