# ADR-0022 — El uso de medios se resuelve en el repositorio de `media`

- Estado: aceptada
- Fecha: 2026-11-26
- Decidida por: usuario (confirmado el 2026-11-26 23:45 CST (America/Mexico_City)); propuesta del coordinador (supuesto S-9 / P-5, feature 001)
- Fuentes: `PROYECTO.md` §7.3, §9.3 · ADR-0003, ADR-0018 · plan 001 P-5

## Contexto

Antes de borrar una imagen hay que saber dónde se usa:
- portadas de notas;
- fotos y portadas de álbumes;
- hero, "Quiénes somos" y OG por defecto;
- dentro del cuerpo de las notas y de los textos del sitio.

ADR-0003 prohíbe importar el repository de otro módulo. Si `media` llamara a
los servicios de `posts`, `albums` y `settings`, y `posts` llamara a `media`
para validar su portada, habría una dependencia circular.

## Decisión

- `modules/media/repository.ts` tiene **consultas de solo lectura** sobre las columnas que referencian medios:
  - `post.cover_media_id`;
  - `album.cover_media_id`;
  - `album_photo.media_id`;
  - `site_settings.{hero,about,default_og}_media_id`.
- Además busca `"mediaId":"<id>"` en `post.content_json`, `site_settings.about_content_json` y `site_settings.privacy_content_json` (formato de ADR-0018).
- `GET /api/admin/media/:id/usage` devuelve `[{ type, id, title }]`. `DELETE` responde 409 `MEDIA_IN_USE` con esa lista si hay usos.
- Los demás módulos usan la API de lectura de `media` (`getMediaByIds`) para validar sus referencias; `media` no llama a ellos.

## Alternativas descartadas

- **Proveedores de uso inyectados por cada módulo:** más cableado en la composición y la tarea de medios tendría que esperar a notas, álbumes y ajustes.
- **Tabla `media_usage` mantenida al guardar:** más escrituras y riesgo de que se desincronice.

## Consecuencias

- El repositorio de `media` conoce columnas de otras tablas. Si una tabla nueva referencia medios, esta consulta se actualiza en la misma tarea; el reviewer lo comprueba.
- La búsqueda en JSON depende de una serialización canónica (`JSON.stringify` sin espacios). El servidor siempre guarda `content_json` así.
- Las pruebas cubren cada tipo de uso (feature 001, T09).

## Cómo revertir

Definir una interfaz `MediaUsageProvider` que implementen `posts`, `albums` y `settings`, inyectada en el servicio de `media` desde la composición de la app.
