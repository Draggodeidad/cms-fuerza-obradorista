# ADR-0037 — Detalle de nota sin hidratación, con un script de mejora propio

- Estado: aceptada
- Fecha: 2026-12-04
- Decidida por: usuario (2026-12-04 13:54, bloqueo de T31 en feature 004)
- Fuentes: spec 004 CA-18, CA-34, CA-48, CA-49 · ADR-0036 · `specs/004-frontend-mvp/checkpoint.md` (registro del 2026-12-04, «T31 bloqueada»)

## Contexto
S-03 (`/notas/[slug]`) hidrataba la página completa con SvelteKit solo para dos interacciones: compartir (copiar enlace y `navigator.share`) y las fachadas de embeds (`embedFacade`, T07). Con eso enviaba 62 007 B gzip de JS (CA-49 pide ≤ 61 440 B) y el LCP simulado de Lighthouse móvil era 2860 ms (CA-48 pide < 2500 ms): la portada compite con ~75 KB de `modulepreload`. La misma página sin JS dio LCP 1885 ms; el LCP observado era 194 ms.

## Decisión
- S-03 usa `csr = false`: SSR sin runtime de SvelteKit ni hidratación.
- Un **script de mejora propio**, un módulo ES pequeño compilado por Vite desde `apps/web/src/lib/enhance/` (no JS escrito a mano en `static/`), se carga con `<script type="module" src>` del mismo origen. Reutiliza `embedFacade` de `/content/embed-facade.ts` sobre el HTML del servidor y mejora el bloque de compartir (copiar y `navigator.share`).
- Sin JS la página es completa: enlaces de WhatsApp, Facebook y X, y en las fachadas solo el enlace (CA-34). Los controles que necesitan JS se ocultan hasta que el script los activa.
- La CSP no cambia: `script-src 'self'` ya permite el módulo; nada inline ni `unsafe-*`.
- `bundle-budget.mjs` cuenta ese módulo (lo lee del HTML) y sigue aplicando las reglas de dependencias prohibidas.

## Alternativas descartadas
- **Subir los límites de CA-48 y CA-49 para S-03:** deja la deuda y crece con cada componente.
- **Recortar fuentes y JS compartido:** ahorro incierto; difícilmente baja ~400 ms de LCP y toca `DESIGN.md`.
- **JS escrito a mano en `static/`:** duplicaría la lógica de las fachadas de T07.

## Consecuencias
- S-03 pasa a pocos KB de JS y su LCP queda limitado por la portada y las fuentes.
- Los componentes de S-03 no pueden depender de estado reactivo en el navegador: toda interacción nueva en la página va al script de mejora.
- `content-body` conserva `use:embedFacade` para las superficies con CSR (vista previa del panel, `/dev/contenido`); en S-03 la acción no corre y la aplica el script.
- S-05 (visor) sigue hidratado; si su Lighthouse incumple CA-48, se evalúa aparte.

## Verificación
`node scripts/frontend/bundle-budget.mjs` (S-03 ≤ 61 440 B), `scripts/frontend/lighthouse.sh T31 /notas/<slug>` (LCP < 2500 ms) y E2E `t31-` (compartir, copiar y fachadas con JS; enlaces sin JS; sin violaciones de CSP).
