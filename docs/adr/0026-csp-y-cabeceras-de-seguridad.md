# ADR-0026 — CSP estricta y cabeceras de seguridad

- Estado: aceptada
- Fecha: 2026-11-26
- Decidida por: usuario (`PROYECTO.md` §14)
- Fuentes: `PROYECTO.md` §5.4, §11.3, §14 (cabeceras, errores) · constitución III

## Contexto

El portal es blanco de desfiguración. La defensa principal es que el HTML se
genera en el servidor (ADR-0018). La CSP es la segunda línea si algo falla.

## Decisión

- **CSP con `kit.csp` de SvelteKit**, una para el sitio público y otra para el panel. Solo se permite:
  - `challenges.cloudflare.com` (Turnstile, ADR-0013);
  - el origen de los medios (ADR-0021);
  - para los embeds (ADR-0020): `frame-src` de `www.youtube-nocookie.com`, `www.facebook.com`, `m.facebook.com` (el plugin redirige ahí en móviles; añadido en la feature 004, T07), `www.instagram.com`, `www.tiktok.com` y `platform.twitter.com`; `script-src` de `platform.twitter.com`; `img-src` de `i.ytimg.com`.
- Además: HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `frame-ancestors 'none'` y una `Permissions-Policy` restrictiva.
- **API:** `secureHeaders` de Hono más `Cache-Control: private, no-store` (ADR-0016).
- Al usuario se le muestran páginas de error genéricas, sin detalles técnicos; el detalle va al log con el request-id (ADR-0027).

## Alternativas descartadas

- **Sin CSP o solo en `report-only`:** pierde la segunda línea de defensa.
- **Una sola CSP para todo:** el panel necesita cosas (editor, subida) que el sitio público no.

## Consecuencias

- Cada tercero nuevo exige actualizar este ADR y la CSP.
- Gracias a la fachada, los dominios de redes solo se cargan tras el clic.
- La feature 001 aplica las cabeceras de la API; la CSP de las páginas llega con el frontend.
- (Nota del 2026-12-01, feature 004.) La CSP y las cabeceras de las páginas ya existen: ADR-0036. `challenges.cloudflare.com` queda solo en el panel.
