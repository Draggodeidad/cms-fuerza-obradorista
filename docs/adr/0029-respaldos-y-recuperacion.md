# ADR-0029 — Respaldos y recuperación

- Estado: aceptada · el token de solo lectura y el almacenamiento quedan reemplazados por ADR-0033
- Fecha: 2026-11-26
- Decidida por: usuario (`PROYECTO.md` §18.2)
- Fuentes: `PROYECTO.md` §18.2, §21 · ADR-0004

## Contexto

Una cuenta comprometida puede borrar o desfigurar contenido. Depender de un
solo proveedor para los datos y para sus respaldos concentra el riesgo.

## Decisión

- **D1 Time Travel:** restauración a cualquier minuto de los últimos 30 días en el plan pagado (7 en el gratuito).
- **Exportación semanal** con `wrangler d1 export`, desde un workflow programado de GitHub Actions, guardada **fuera de Cloudflare y cifrada**.
- **R2:** copia periódica del bucket con `rclone` a otro almacenamiento. Es incremental, porque las claves son inmutables (ADR-0021).
- El procedimiento de restauración se documenta y **se ensaya una vez antes del lanzamiento**.

## Alternativas descartadas

- **Solo Time Travel:** si se pierde la cuenta de Cloudflare, se pierde también el respaldo.
- **Exportaciones manuales:** se olvidan.

## Consecuencias

- Pendiente antes del lanzamiento (no bloquea la API): elegir el almacenamiento externo y dónde vive la clave de cifrado. Se registrará como ADR nuevo.
- El workflow de respaldo necesita un token de Cloudflare de solo lectura sobre D1 y R2, distinto del de deploy (ADR-0006).
