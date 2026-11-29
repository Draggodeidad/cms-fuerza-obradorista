# Preparación

Todos los comandos se ejecutan desde la raíz. El usuario inicia sesión en la cuenta correcta; no comparte credenciales ni salidas sensibles con el coordinador.

## Cuenta y recursos

Usuario, cuenta Cloudflare elegida, antes de operar staging:

```bash
pnpm --filter @fo/web exec wrangler login
```

Coordinador, staging: confirmar primero que los recursos existentes no se duplicarán. Si aún no existen, crear D1 y R2; `wnam` es una preferencia de ubicación, no garantía de jurisdicción. Registrar ID público y región efectiva con `d1 info`.

```bash
pnpm --filter @fo/web exec wrangler d1 create fuerza-obradorista-staging --location wnam --no-update-config
pnpm --filter @fo/web exec wrangler r2 bucket create fuerza-obradorista-media-staging --location wnam --no-update-config
pnpm --filter @fo/web exec wrangler d1 info fuerza-obradorista-staging
```

La consulta por nombre, sin `--env`, busca el recurso real por API. Usar `DB --env staging` solo después de que T10 integre el ID real en el binding; antes apunta a un ID de relleno. En producción, esperar igualmente a T09 antes de usar su binding.

Coordinador, producción **solo después del OK explícito del usuario**:

```bash
pnpm --filter @fo/web exec wrangler d1 create fuerza-obradorista --location wnam --no-update-config
pnpm --filter @fo/web exec wrangler r2 bucket create fuerza-obradorista-media --location wnam --no-update-config
```

Entregar ID público, subdominio workers.dev y site key pública real al responsable de configuración. No habilitar producción con marcadores. No publicar el bucket por r2.dev.

## Secretos del Worker

Usuario, staging: Wrangler pide cada valor interactivamente. `BETTER_AUTH_SECRET` debe ser aleatorio, de al menos 32 caracteres y distinto por entorno; usar el secreto de prueba de Turnstile de `.dev.vars.example` en staging.

```bash
pnpm --filter @fo/web exec wrangler secret put BETTER_AUTH_SECRET --env staging
pnpm --filter @fo/web exec wrangler secret put TURNSTILE_SECRET_KEY --env staging
```

Usuario, producción, solo tras autorización y widget real con hostname exacto:

```bash
pnpm --filter @fo/web exec wrangler secret put BETTER_AUTH_SECRET --env production
pnpm --filter @fo/web exec wrangler secret put TURNSTILE_SECRET_KEY --env production
```

Nunca pasar valores por argumento ni con `echo`, ni guardarlos en el repositorio o checkpoint.

## GitHub y permisos

Usuario, Settings del repositorio: crear environments `staging`, `production` y `backup`, limitar sus ramas a `main`; production requiere revisores y, si está disponible, impedir autoaprobación. Confirmar que el plan de GitHub permite esa protección y retención de artifacts; si no, registrar el bloqueo. Backup es separado, limitado a main y sin aprobación semanal. Los checks de PR no reciben secretos.

| Dónde                  | Secretos                                               | Variables                                                                                      |
| ---------------------- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| Environment staging    | `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`        | `DEPLOY_BASE_URL`: origen HTTPS de staging                                                     |
| Environment production | `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`        | `DEPLOY_BASE_URL`: origen HTTPS de producción                                                  |
| Environment backup     | `CLOUDFLARE_BACKUP_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` | Ninguna                                                                                        |
| Repositorio            | Ninguno para estos jobs                                | `PRODUCTION_READY`, `BACKUP_PRODUCTION_ENABLED`: ausentes o false hasta cumplir precondiciones |

El account ID se guarda como secreto por el contrato del proyecto. `PRODUCTION_READY=true` se habilita después de recursos, configuración y protección; `BACKUP_PRODUCTION_ENABLED=true` después de verificar el respaldo de producción. Son variables de repositorio, no de environment: las condiciones se evalúan antes de entrar al job.

| Actor o token                             | Permisos mínimos en la cuenta elegida                                                                       |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Deploy CI, token separado por environment | Account / Workers Scripts / Edit y D1 / Edit; sin crear buckets, KV, DNS, zonas, rutas ni Turnstile         |
| Backup CI, token propio                   | Account / D1 / Edit; sin Workers ni R2                                                                      |
| Seed remoto del usuario                   | Login interactivo; si usa token, D1 Edit y Workers Scripts Edit para el proxy remoto; revocarlo al terminar |
| Creación de recursos del coordinador      | D1 Edit y Workers R2 Storage Edit                                                                           |
| Restauración                              | D1 Edit; Workers Scripts Edit solo para rollback o deploy                                                   |
| Widget Turnstile                          | Dashboard del usuario o Account / Turnstile / Edit por API, fuera de CI                                     |
| GitHub Actions                            | `contents: read`; configuración de environments por el usuario con acceso administrativo                    |

Un token de cuenta no se restringe a una sola D1 o Worker. Workers Scripts Edit puede cambiar bindings y acceder indirectamente a datos mediante código; separar environments reduce exposición, pero no aísla la cuenta. Si el primer deploy pide otro permiso, registrar endpoint y scope antes de cambiarlo; no ampliar automáticamente. No reutilizar el token de backup para operaciones manuales.

## Clave de respaldo

Usuario, fuera del repositorio y de CI: elegir rutas privadas para `age_identity_file` y `age_recipient_file`, instalar age y ejecutar desde la raíz. Proteger y guardar la identidad privada en un lugar seguro; entregar únicamente el recipient público para que T08 incorpore `docs/operacion/backup-recipient.txt`.

```bash
age-keygen -o "$age_identity_file"
age-keygen -y "$age_identity_file" > "$age_recipient_file"
```
