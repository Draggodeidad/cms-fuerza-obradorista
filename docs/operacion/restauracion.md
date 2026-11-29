# Restauración D1

Todos los comandos parten de la raíz y los ejecuta el usuario o coordinador autorizado. Una restauración interrumpe operaciones; acordar ventana, detener escrituras y esperar jobs de backup/deploy. Confirmar cuenta, entorno, ID D1, versión de Worker y SHA de migraciones antes de actuar. No aceptar prompts destructivos sin revisar; no usar `--yes`. Producción requiere OK explícito. No registrar datos personales, SQL ni credenciales.

## Time Travel

En el plan gratuito hay siete días de historial. En staging, guardar el bookmark actual B0 y elegir el instante objetivo dentro de esa ventana. `scripts/sdd/now.sh --iso` proporciona hora con zona. Definir `restore_timestamp` con el instante elegido antes de consultar. Time Travel ya opera en remoto y no lleva `--remote`. Los comandos con `DB --env staging` requieren que T10 haya integrado el ID real; antes el binding contiene un ID de relleno. Para producción, esperar igualmente a T09 y comprobar el ID real antes de usar `DB --env production`.

```bash
scripts/sdd/now.sh --iso
pnpm --filter @fo/web exec wrangler d1 time-travel info DB --env staging --json
pnpm --filter @fo/web exec wrangler d1 time-travel info DB --env staging --timestamp "$restore_timestamp" --json
```

Guardar el bookmark devuelto como `restore_bookmark`. Conservar B0 por separado como evidencia anterior a la operación. Revisar el destino y confirmar el prompt:

```bash
pnpm --filter @fo/web exec wrangler d1 time-travel restore DB --env staging --bookmark "$restore_bookmark"
```

Copiar el valor `previous_bookmark` que devuelve **esa restauración** y asignarlo a `previous_bookmark`; es el bookmark para deshacer y puede diferir de B0. Registrarlo aparte. Si se decide deshacer, usar ese valor devuelto y confirmar el prompt:

```bash
pnpm --filter @fo/web exec wrangler d1 time-travel restore DB --env staging --bookmark "$previous_bookmark"
```

Comprobar esquema, conteos e invariantes, migraciones, health, smoke y acceso manual antes de reabrir. Si el esquema retrocedió, decidir primero qué Worker y migraciones son compatibles; no reaplicar migraciones automáticamente. Para producción repetir con `--env production` solo tras autorización y verificación explícita del destino.

## Importar una copia cifrada

Usuario: verificar run, SHA y entorno del artifact y descargarlo fuera del repo. Crear una D1 **nueva y vacía**; nunca importar sobre tablas existentes ni borrar producción para hacer sitio. Sustituir los dos marcadores de ruta por las rutas privadas reales y ejecutar el bloque completo en staging desde la raíz. El subproceso crea un directorio privado fuera del repo y limpia el SQL al salir, incluso ante error o señales:

```bash
(
  set -e
  umask 077
  age_identity_file='<ruta-absoluta-privada-de-identidad>'
  encrypted_backup_file='<ruta-absoluta-del-artifact-cifrado>'
  restore_dir=$(mktemp -d /tmp/fo-restore.XXXXXXXX)
  trap 'rm -rf -- "$restore_dir"' EXIT
  trap 'exit 1' INT TERM
  restore_sql_file="$restore_dir/backup.sql"
  age -d -i "$age_identity_file" -o "$restore_sql_file" "$encrypted_backup_file"
  pnpm --filter @fo/web exec wrangler d1 create fuerza-obradorista-staging-restauracion --location wnam --no-update-config
  pnpm --filter @fo/web exec wrangler d1 execute fuerza-obradorista-staging-restauracion --remote --env staging --file "$restore_sql_file"
  pnpm --filter @fo/web exec wrangler d1 execute fuerza-obradorista-staging-restauracion --remote --env staging --command "SELECT count(*) AS migraciones FROM d1_migrations; SELECT count(*) AS tablas FROM sqlite_master WHERE type = 'table';"
)
```

La consulta de solo lectura verifica conteos sin mostrar datos personales. Se usa `d1 execute` por nombre porque `migrations list --remote` exige un binding configurado y la nueva D1 se creó sin modificar la configuración. Validar además esquema, conteos e invariantes, health y acceso una vez conectada. No imprimir SQL ni guardarlo en logs. R2 y secretos no están en el export.

Para conectar la base restaurada, abrir una tarea acotada y PR que cambie nombre e ID del binding D1 de staging y regenere tipos si corresponde; pasar checks y desplegar por CI con build seleccionado. Conservar la D1 anterior hasta validar para poder revertir el cambio. No modificar bindings local o production al restaurar staging. Producción requiere procedimiento equivalente, OK explícito y aprobación del environment.

## Ensayo de staging

1. Coordinador y usuario acuerdan ventana y detienen escrituras; registran ID público D1, SHA del Worker/migraciones y hora local.
2. Obtener B1 con `time-travel info` como arriba. Usuario crea un registro sintético identificable y comprueba su presencia; registrar conteos sin datos personales.
3. Obtener B0 inmediatamente antes de restaurar y guardarlo como evidencia. Restaurar B1 confirmando el prompt; copiar el `previous_bookmark` devuelto por esa restauración para deshacer. Comprobar ausencia del registro sintético y conservación de tablas base y conteos pertinentes.
4. Verificar migraciones, health, smoke y acceso; el smoke puede agregar una fila `login_failed` después de restaurar, que no pertenece al estado original. Si procede, usar el `previous_bookmark` devuelto para deshacer y verificar nuevamente.
5. Coordinador registra en su checkpoint hora con zona, ID, B0, B1 y bookmark devuelto para deshacer, SHA, comandos, conteos antes/después, request-id y enlace al run, sin secretos ni datos personales. Reabrir solo después de validar.
