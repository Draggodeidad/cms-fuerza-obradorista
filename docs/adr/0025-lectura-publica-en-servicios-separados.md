# ADR-0025 — Lectura pública en servicios separados (`public-*`)

- Estado: aceptada
- Fecha: 2026-11-26
- Decidida por: usuario (confirmado el 2026-11-26 23:45 CST (America/Mexico_City)); propuesta del coordinador (P-8, feature 001)
- Fuentes: `PROYECTO.md` §4, §7.2, §15.1 · ADR-0002, ADR-0009, ADR-0023 · plan 001 P-8

## Contexto

ADR-0002 dice que las páginas públicas llaman a los servicios directo. Si
reutilizan los servicios del panel, basta olvidar un filtro para mostrar un
borrador, o un campo interno como `content_json` o el ID del autor.

## Decisión

- Cada módulo con contenido público (`posts`, `albums`, `settings`, `social`) tiene `public-service.ts` y `public-repository.ts`.
  - Solo consultan `status = 'published'`, o `is_visible = 1` en las redes.
  - Devuelven DTOs públicos: sin `content_json`, sin IDs de autor y con las URLs de medios ya resueltas por `mediaUrl`.
- `packages/server/src/public/index.ts` compone `createPublicReader(deps)`, que es lo único que importan los `load` de `apps/web`.
- Un slug anterior devuelve `{ kind: "redirect", slug }` para que la página responda 301.
- Ajustes y redes se leen a través de `ReadCache` (ADR-0009).

## Alternativas descartadas

- **Los mismos servicios del panel con una bandera `public`:** un olvido expone contenido no publicado.
- **Un módulo `public` con su propio repositorio sobre todas las tablas:** rompe las fronteras de módulo de ADR-0003.

## Consecuencias

- Cada módulo tiene dos caminos de lectura. Un cambio de columnas actualiza ambos en la misma tarea.
- Las pruebas de lectura pública siempre incluyen borradores y archivados entre sus fixtures (feature 001, CA-8).

## Cómo revertir

Unificar en el servicio de cada módulo con funciones `getPublished*` y conservar las pruebas de CA-8.
