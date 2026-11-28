# ADR-0028 — Estrategia de pruebas

- Estado: aceptada
- Fecha: 2026-11-26
- Decidida por: usuario (`PROYECTO.md` §6, §16.2)
- Fuentes: `PROYECTO.md` §16.2, §16.4 · constitución IV.2, IV.3

## Contexto

D1 y R2 tienen diferencias sutiles con SQLite en memoria y con un sistema de
archivos. Los permisos son la barrera de seguridad (ADR-0014) y deben probarse
siempre.

## Decisión

| Nivel | Herramienta | Qué cubre |
|-------|-------------|-----------|
| Unitarias | Vitest | URLs de embeds, slugs, esquema de Tiptap, render a HTML y reglas de servicios (último admin, transiciones). |
| Integración | Vitest + `@cloudflare/vitest-pool-workers` | Endpoints de Hono contra **D1 y R2 reales en Miniflare**, con las migraciones aplicadas: permisos por rol, validación y 409. |
| E2E | Playwright | Login con la clave de prueba de Turnstile, crear y publicar una nota con portada y verla en público, crear un álbum, editar redes, impedir que un editor borre. |
| Calidad | Lighthouse CI + axe | Rendimiento y accesibilidad en `/` y `/notas/[slug]`. |

- **Regla:** todo endpoint nuevo trae prueba de permisos (sin sesión, editor y admin). Cada criterio de aceptación tiene una prueba o un comando.
- **Sin red real en las pruebas:** `siteverify` y cualquier llamada externa se interceptan.
- Los secretos de prueba son constantes de prueba, marcadas como tales, y nunca valores reales.
- Las sesiones de prueba se crean por la API de Better Auth, con un login real, y se reutilizan por archivo.

## Alternativas descartadas

- **Simular D1 con SQLite en memoria (`better-sqlite3`):** se comporta distinto que D1 (FKs, límites, API de lotes).
- **Solo E2E:** lentas y no aíslan reglas de negocio.

## Consecuencias

- Las pruebas de integración necesitan el binario `workerd` (se instala con las dependencias).
- La feature 001 cubre unitarias e integración. E2E, Lighthouse y axe llegan con el frontend.
