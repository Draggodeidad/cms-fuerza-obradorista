# ADR-0036 — Panel sin SSR, guardia por layouts y CSP por superficie

- Estado: supuesto
- Fecha: 2026-12-01
- Decidida por: coordinador (feature 004, P-7 y P-8)
- Fuentes: `PROYECTO.md` §7.2, §14 · constitución I.2, II.4, III · ADR-0014, ADR-0026, ADR-0034, ADR-0035 · plan 004 §Sesión y gates, §CSP y cabeceras · T03

## Contexto
El Worker corre en el plan gratuito (10 ms de CPU por petición, ADR-0034). El panel es interactivo y lo usa poca gente; el sitio público debe llevar el mínimo JavaScript. ADR-0026 pide una CSP para el público y otra para el panel, pero `kit.csp` solo admite una configuración por aplicación.

## Decisión
- **Renderizado:** `/admin/**` con `ssr = false` y `csr = true`; el resto con SSR y `csr = false` por defecto.
- **Guardia:** en `+layout.server.ts` por grupo de rutas, con una sola función (`nextStep`): sin sesión → login; contraseña temporal → cambio; admin sin 2FA → cuenta. La sesión se lee por petición con `event.fetch`, sin estado en el módulo, y no depende de `url`, para no repetirse al navegar. Es comodidad de navegación: la barrera sigue siendo `requireRole` (ADR-0014).
- **CSP:** base común en `kit.csp` (modo `auto`). `lib/server/csp.ts` la amplía en `hooks.server.ts` sin tocar nonces ni hashes: panel = base + `challenges.cloudflare.com` en `script-src` y `frame-src`, y `data:`/`blob:` en `img-src`; ambas superficies suman el origen de `MEDIA_BASE_URL`. `script-src` sin `unsafe-*`; `style-src-attr 'unsafe-inline'` porque Bits UI posiciona con `style`.
- **Cabeceras de páginas:** HSTS de un año con `includeSubDomains`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors 'none'` y `noindex`; panel con `Cache-Control: private, no-store`.
- **Zod en el navegador** con `jitless` (`hooks.client.ts`): su detección de `new Function` viola la CSP.

## Alternativas descartadas
- **SSR en todo el panel:** CPU por petición sin beneficio para pantallas privadas.
- **Una CSP amplia para todo el sitio:** abre Turnstile, `data:` y `blob:` al público.
- **Guardia por prefijo en el hook:** concentra los gates lejos de cada grupo de rutas.
- **Sesión en caché de módulo:** cruza datos entre peticiones (constitución II.4).
- **`unsafe-eval` para Zod:** debilita la segunda línea de defensa.

## Consecuencias
- El panel no funciona sin JavaScript.
- Un tercero nuevo exige cambiar ADR-0026, `vite.config.ts` o `csp.ts`, y la prueba que fija la lista exacta de orígenes.
- Componentes que inyectan `<style>` en tiempo de ejecución (p. ej. el PIN de Bits UI) no se pueden usar.
- HSTS con `includeSubDomains` obliga a que todo subdominio del dominio propio sirva HTTPS: revisar al contratarlo (ADR-0005).

## Verificación
CA-29, CA-30 y CA-53 de la spec 004: `t03-session.e2e.ts`, `t03-csp.e2e.ts` (desarrollo y build) y `csp.test.ts`.

## Cómo revertir
Cambiar `ssr`/`csr` en `admin/+layout.ts` y las adiciones de `csp.ts`. Quitar `includeSubDomains` no retira el valor ya guardado por los navegadores hasta que caduca.
