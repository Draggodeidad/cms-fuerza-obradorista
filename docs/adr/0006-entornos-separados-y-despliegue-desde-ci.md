# ADR-0006 — Entornos separados y despliegue desde CI

- Estado: aceptada · el flujo de CI (`main` → producción y preview en PR) queda reemplazado por ADR-0032
- Fecha: 2026-11-26
- Decidida por: usuario (`PROYECTO.md` §2.3, §16.4, §18.1)
- Fuentes: `PROYECTO.md` §14 (secretos, dependencias, mínimo privilegio), §16.3, §16.4, §18.1 · constitución III.3, V.3, V.4

## Contexto

El MVP se considera terminado cuando "las pruebas pasan y el despliegue sale
desde CI". Un sitio político no puede arriesgar datos de producción en pruebas.

## Decisión

- **Tres entornos**, cada uno con su propia D1 y su propio bucket R2, que nunca comparten datos:
  - local: `pnpm dev` con el *platform proxy* de Wrangler y `.dev.vars`;
  - staging: su propio Worker;
  - producción.
- `wrangler.jsonc` con una sección por entorno.
  - Vars: `PUBLIC_SITE_URL`, `BETTER_AUTH_URL`, `TURNSTILE_SITE_KEY` y `MEDIA_BASE_URL`.
  - Secretos con `wrangler secret`: `BETTER_AUTH_SECRET` y `TURNSTILE_SECRET_KEY`.
- **GitHub Actions:**
  - PR: install → lint → typecheck → test → build → deploy preview (`wrangler versions upload`) → E2E contra el preview.
  - `main`: lo mismo → migraciones D1 de producción → deploy → smoke test.
- El token de Cloudflare en CI solo tiene permisos de deploy. `pnpm audit` corre en CI, Renovate o Dependabot proponen las actualizaciones y las versiones quedan fijadas con lockfile.
- Los cambios entran a `main` solo por PR. Los agentes no hacen push ni despliegan (constitución V.4).

## Alternativas descartadas

- **Desplegar desde la máquina de alguien:** sin trazabilidad, con secretos locales.
- **Compartir la BD entre staging y producción:** una prueba puede publicar o borrar contenido real.

## Consecuencias

- La feature 001 solo agrega CI sin despliegue (T07). Los jobs de deploy llegan cuando exista la cuenta de Cloudflare.
- Ningún secreto vive en el repo, en los logs ni en los checkpoints; `.dev.vars` está en `.gitignore`.
