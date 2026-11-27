# ADR-0009 — Sin KV ni caché de edge en el MVP

- Estado: aceptada
- Fecha: 2026-11-26
- Decidida por: usuario (`PROYECTO.md` §17 D-A2)
- Fuentes: `PROYECTO.md` §13 · constitución I.5

## Contexto

Con el tráfico de un sitio institucional, D1 responde en pocos milisegundos.
KV tiene consistencia eventual (hasta ~60 s) y obliga a invalidar al guardar.
La Cache API de Workers no funciona en `*.workers.dev` (ADR-0005).

## Decisión

- **MVP:** SSR en cada visita, directo de D1, con las consultas apoyadas en los índices de `database.sql`. Imágenes con `Cache-Control: public, max-age=31536000, immutable`. La API y el panel siempre con `Cache-Control: private, no-store`.
- **Con dominio:** páginas públicas con `Cache-Control: public, s-maxage=60, stale-while-revalidate=300`.
- **Si el tráfico lo exige** (por ejemplo, en campaña): KV para los datos que salen en todas las páginas (ajustes del sitio y redes), invalidado al guardar.
- Para que ese cambio sea local: la lectura pública de ajustes y redes pasa por una interfaz `ReadCache` inyectada, cuya implementación inicial **no cachea nada** (feature 001, T06).

## Alternativas descartadas

- **KV desde el inicio:** invalidaciones en cada guardado y casos de "publiqué y no aparece".
- **Cache API:** no disponible en `workers.dev`.

## Consecuencias

- No hay binding de KV en `wrangler.jsonc`.
- Los límites de lectura de D1 en el plan gratuito sobran para el volumen esperado (`PROYECTO.md` §19).
