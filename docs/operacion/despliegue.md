# Despliegue y recuperación de código

Todos los comandos parten de la raíz. El usuario autoriza las acciones remotas; CI ejecuta deploys con los environments preparados. Revisar el SHA y el run antes de continuar.

## De PR a producción

Un PR ejecuta checks de lint, tipos, pruebas, build, auditoría y workflows; no recibe secretos ni despliega. Tras merge autorizado a `main`, CI espera checks y despliega staging: recompila el mismo SHA con `CLOUDFLARE_ENV=staging`, ejecuta `verify-deploy-config` con `DEPLOY_ENV=staging`, aplica `pnpm db:migrate:staging`, despliega y corre el smoke. Un build genérico o de otro entorno no sirve: el adapter aplana la configuración al compilar y `--env` posterior no cambia sus bindings. Siempre seleccionar `CLOUDFLARE_ENV` antes del build.

Para producción el usuario selecciona `main` en Actions → **Deploy production** → Run workflow. Se repiten checks; el environment `production` exige aprobación y el job exige `PRODUCTION_READY=true`. CI construye con `CLOUDFLARE_ENV=production`, verifica con `DEPLOY_ENV=production`, aplica `pnpm db:migrate:prod`, despliega y ejecuta smoke. Si falta configuración real, protección o autorización, detenerse. Registrar enlace, SHA y resultado en el checkpoint del coordinador. La primera ejecución remota de staging depende del merge a main; un workflow nuevo no puede despacharse antes de existir en la rama predeterminada.

## Primer administrador

Usuario, staging, después de migrar y con login Wrangler autorizado; introducir email y contraseña en los prompts:

```bash
DB_SEED_TARGET=staging pnpm db:seed-admin
```

Usuario, producción, solo después del OK, migración y preparación:

```bash
DB_SEED_TARGET=production pnpm db:seed-admin
```

Nunca poner credenciales como argumentos: pnpm repite la línea de comandos y el shell conserva historial. El script rechaza cuentas existentes y no las modifica. Confirmar únicamente el resultado, sin compartir credenciales.

## Comprobaciones

Usuario o coordinador, contra el origen HTTPS público del entorno elegido, sin ruta ni barra final:

```bash
DEPLOY_BASE_URL="$deploy_base_url" pnpm deploy:smoke
```

Definir `deploy_base_url` con el origen real. Comprueba health, HTML y noindex, robots y el rechazo de login sin captcha o por límite de intentos. No usa credenciales, pero el intento fallido puede añadir una fila `login_failed` a auditoría y afectar el límite de intentos (U-9). No repetir automáticamente.

Usuario, **solo manualmente contra staging**, con `ADMIN_EMAIL`, `ADMIN_PASSWORD` y `SMOKE_NEW_PASSWORD` suministradas por un mecanismo privado al proceso; si la cuenta ya tiene 2FA, también `SMOKE_TOTP_SECRET`. Definir `api_base_url` con el origen público de staging. No incluir credenciales en argumentos, logs, historial ni checkpoint:

```bash
API_BASE_URL="$api_base_url" pnpm api:smoke
```

Este smoke completo modifica contenido, cambia la contraseña y configura 2FA; conservar sus credenciales y secreto 2FA fuera del repo. Confirmar «API smoke OK» al coordinador, quien registra resultado y enlace del deploy sin datos sensibles. No correrlo en producción.

## Rollback y límites

Usuario o coordinador, staging, con autorización operativa: identificar versión compatible y definir `worker_version_id` con su ID público. El rollback de código no revierte migraciones, D1 ni R2.

```bash
pnpm --filter @fo/web exec wrangler versions list --env staging
pnpm --filter @fo/web exec wrangler rollback "$worker_version_id" --env staging
```

Para producción usar `--env production` en ambos comandos solo con autorización y aprobación operativa. Registrar versiones y ejecutar smoke. Comprobar compatibilidad de esquema antes de reabrir; reponer el estado deseado mediante PR y CI.

Workers Free permite 10 ms de CPU por petición: scrypt o SSR pueden provocar error 1102. Registrar ruta, request-id, SHA y métricas sin credenciales; revisar logs y consultar al usuario sobre Workers Paid (ADR-0034). No debilitar autenticación ni ocultar el fallo. El smoke sin contraseña no demuestra que el login real funcione.
