# ADR-0008 — Convenciones del modelo de datos

- Estado: aceptada
- Fecha: 2026-11-26
- Decidida por: usuario (`PROYECTO.md` §9.3)
- Fuentes: `PROYECTO.md` §9.1–§9.3 · encabezado de `database.sql`

## Contexto

D1 es SQLite: no tiene tipos de fecha, booleanos ni enums nativos. Los IDs de
un sitio público no deben revelar cuántos registros hay.

## Decisión

- Tablas en inglés, en `snake_case` y en singular.
- **IDs:** `TEXT`. Las tablas propias usan UUID v7, generado en la app, que es ordenable por tiempo y no revela volumen. Las tablas de Better Auth usan los IDs de la librería.
- **Fechas:** `INTEGER` en milisegundos Unix (Drizzle `timestamp_ms`). La app siempre envía el valor y actualiza `updated_at` (`$onUpdate`); no hay triggers. Se muestran en `America/Mexico_City` (ADR-0030).
- **Booleanos:** `INTEGER` 0/1 con `CHECK`. **Enums:** `TEXT` con `CHECK`, duplicados como `z.enum` en `packages/shared`. La BD es la última línea de defensa.
- **`site_settings`:** una sola fila tipada (`id = 1`), no clave/valor.
- **Contenido enriquecido:** `*_content_json` (fuente editable) + `*_content_html` (generado en el servidor) (ADR-0018).
- **Llaves foráneas siempre** (D1 las aplica). Las portadas e imágenes referidas usan `ON DELETE SET NULL`; `album_photo` y `post_slug_redirect` usan `CASCADE`. `post.category_id` es `RESTRICT`.
- Una nota o un álbum `published` siempre tiene `published_at` (`CHECK`).

## Alternativas descartadas

- **Enteros autoincrementales:** revelan cuántas notas o usuarios hay.
- **UUID v4:** no se ordenan por tiempo.
- **Fechas como texto ISO en la BD:** ocupan más y obligan a convertir en cada comparación.
- **Ajustes clave/valor:** sin tipos; cada lectura tiene que convertir.

## Consecuencias

- Agregar un valor a un enum exige una migración (nuevo `CHECK`) y el cambio en `packages/shared`, juntos.
- La API serializa las fechas como ISO 8601 (ADR-0016); la BD guarda milisegundos.
