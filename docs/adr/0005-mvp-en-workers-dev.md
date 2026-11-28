# ADR-0005 — El MVP se publica en `workers.dev` hasta tener dominio

- Estado: aceptada
- Fecha: 2026-11-26
- Decidida por: usuario (`PROYECTO.md` §17 D-7)
- Fuentes: `PROYECTO.md` §12.2, §13.1, §15.1, §18.3

## Contexto

El dominio se compra al terminar el MVP. Un dominio temporal no debe quedar
indexado, y en `*.workers.dev` hay funciones de Cloudflare que no están
disponibles (Cache API, Rate Limiting y WAF por zona).

## Decisión

- Staging y producción viven en `*.workers.dev` hasta tener dominio.
- Mientras tanto:
  - `X-Robots-Tag: noindex` y `robots.txt` con `Disallow: /`;
  - las imágenes se sirven desde el Worker en `/media/*` leyendo R2 por binding, **nunca** por `r2.dev`;
  - no hay caché de edge (ADR-0009);
  - el límite de intentos del login es el de Better Auth en BD (ADR-0010).
- Ninguna URL absoluta se escribe en el código. Se construyen con `PUBLIC_SITE_URL`, `BETTER_AUTH_URL` y `MEDIA_BASE_URL` mediante funciones centrales (`mediaUrl(key)`). Cambiar al dominio es configuración.
- El paso a dominio sigue la checklist de `PROYECTO.md` §18.3: quitar `noindex`, conectar `media.<dominio>`, activar `s-maxage`, Rate Limiting y WAF.

## Alternativas descartadas

- **Comprar el dominio primero:** retrasa el MVP y genera costos antes de validarlo.
- **URLs públicas `r2.dev`:** tienen límite de tasa y Cloudflare no las recomienda para producción.

## Consecuencias

- Cada imagen cuesta una invocación del Worker hasta tener `media.<dominio>`.
- Quitar `noindex` es un paso explícito del lanzamiento; olvidarlo deja el sitio fuera de Google.
