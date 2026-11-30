# ADR-0004 — Cloudflare como plataforma única; Workers Paid en producción

- Estado: aceptada · "Workers Paid en producción" suspendido por ADR-0034
- Fecha: 2026-11-26
- Decidida por: usuario (`PROYECTO.md` §17 D-A8; principio de costo §1)
- Fuentes: `PROYECTO.md` §6, §18.1, §19 · constitución I.5

## Contexto

El portal debe costar casi nada, correr cerca de México y no requerir
servidores que alguien tenga que mantener. El hash de contraseñas (scrypt) y
el SSR pueden pasar de los 10 ms de CPU del plan gratuito de Workers.

## Decisión

- Todo corre en Cloudflare:
  - **Workers** (+ Static Assets) para la app;
  - **D1** (SQLite) como base de datos, con *location hint* de Norteamérica;
  - **R2** para las imágenes;
  - **Turnstile** como anti-bots.
- Bindings `DB` (D1) y `MEDIA` (R2). `compatibility_date` fijo y `compatibility_flags: ["nodejs_compat"]`.
- Se desarrolla en el plan gratuito. **Producción usa Workers Paid (5 USD/mes):** 30 s de CPU por petición (evita el error 1102 en el login) y 30 días de Time Travel en D1.
- Sin KV en el MVP (ADR-0009).

## Alternativas descartadas

- **VPS con Node y Postgres:** costo fijo, parches y respaldos a mano.
- **Vercel o Netlify con una BD externa:** varios proveedores y costos de salida.
- **Workers gratuito en producción:** riesgo de 1102 en el login con scrypt.

## Consecuencias

- Sin sistema de archivos ni estado en memoria compartido: todo por bindings dentro de la petición (ADR-0003).
- Las pruebas de integración corren en Miniflare con D1 y R2 reales (ADR-0028).
- Se acepta depender de Cloudflare; Drizzle y el SQL estándar reducen el costo de una migración futura.
- La cuenta de Cloudflare es requisito para desplegar (queda fuera de la feature 001).
