# ADR-0032 — Staging automático desde `main` y producción con disparo manual

- Estado: aceptada
- Fecha: 2026-11-29
- Decidida por: usuario (spec 002, U-8)
- Fuentes: `PROYECTO.md` §16.4, §18.1 · ADR-0006 · `specs/002-despliegue-cloudflare/{spec,plan}.md`

## Contexto
ADR-0006 preveía que cada push a `main` desplegara a producción y que cada PR
tuviera un preview con E2E. Todavía no hay E2E, y un sitio político no debe
llegar a producción sin una aprobación humana.

## Decisión
- Los PR solo ejecutan comprobaciones (lint, typecheck, test, build y audit). No despliegan ni reciben secretos.
- Cada push a `main` ejecuta las comprobaciones y después el job `deploy-staging` (`environment: staging`). Ese job hace un build con `CLOUDFLARE_ENV=staging`, valida la configuración, migra la D1 de staging, despliega y corre el smoke de solo lectura.
- Producción solo se despliega con `workflow_dispatch` desde `main`, a través del environment `production` de GitHub con revisión requerida. Repite las comprobaciones, migra, despliega y corre el smoke.
- Los deploys de un mismo entorno se serializan (`concurrency` fijo por entorno, sin cancelar uno en curso).
- Wrangler se usa desde el lockfile (`pnpm --filter @fo/web exec wrangler`), no con `wrangler-action`.

## Alternativas descartadas
- **`main` → producción automático (ADR-0006):** no hay aprobación humana ni E2E.
- **Deploy de preview en PR:** expone secretos a código de PR y no hay E2E que lo justifique (queda para después).

## Consecuencias
- Reemplaza el tramo "main → producción" y el preview de PR de ADR-0006. El resto de ADR-0006 sigue vigente (entornos separados, secretos y token de deploy).
- El primer deploy de staging ocurre al fusionar el PR de la feature 002, porque GitHub no permite despachar un workflow que aún no existe en `main`.

## Verificación
CA-7 y CA-8 de la spec 002 (lectura del YAML, actionlint y corridas reales).
