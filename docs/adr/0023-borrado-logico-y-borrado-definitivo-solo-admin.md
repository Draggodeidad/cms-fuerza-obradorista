# ADR-0023 — Borrado lógico por estado; borrado definitivo solo admin

- Estado: aceptada
- Fecha: 2026-11-26
- Decidida por: usuario (`PROYECTO.md` §3, §4, §9.3)
- Fuentes: `PROYECTO.md` §3, §4 (contenido archivado), §5.2, §5.5, §9.3, §21

## Contexto

Un borrado accidental o malicioso de contenido político es difícil de
explicar. En periodos electorales puede hacer falta retirar contenido de forma
masiva sin perderlo (§21).

## Decisión

- Las notas y los álbumes se **archivan**: el estado `archived` hace que el público vea 404, pero el contenido sigue en la BD y en el panel. "Restaurar" lo devuelve a borrador.
- **Solo un admin** puede borrar de forma definitiva notas, álbumes e imágenes. La UI pide confirmación con el nombre del elemento y la acción queda en la bitácora.
- Una imagen en uso no se puede borrar (409 con la lista de usos; ADR-0022).
- Efectos en la BD:
  - borrar una nota borra sus `post_slug_redirect`;
  - borrar un álbum borra sus `album_photo`, pero no los medios;
  - las filas de `audit_log` sobreviven (`user_email` copiado, FKs con `SET NULL`).

## Alternativas descartadas

- **Columna `deleted_at`:** duplica lo que ya expresa el estado.
- **Permitir que el editor borre:** el riesgo de vandalismo desde una cuenta de editor robada es alto (§21).

## Consecuencias

- Las consultas públicas filtran siempre por `status = 'published'` (ADR-0025).
- Archivar en masa es posible si lo pide el área jurídica.
