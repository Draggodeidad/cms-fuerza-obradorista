#!/usr/bin/env bash
set -euo pipefail
umask 077

case "${BACKUP_ENVIRONMENT:-}" in
  staging|production) ;;
  *) echo 'Entorno de respaldo inválido.' >&2; exit 1 ;;
esac
recipient_file="${BACKUP_RECIPIENT_FILE:-docs/operacion/backup-recipient.txt}"
if [[ ! -f "$recipient_file" ]] || ! awk '
  /^[[:space:]]*(#|$)/ { next }
  /^age1[023456789acdefghjklmnpqrstuvwxyz]{58}$/ { found=1; next }
  { exit 1 }
  END { if (!found) exit 1 }
' "$recipient_file"; then
  echo 'Recipient de respaldo ausente o inválido.' >&2
  exit 1
fi
: "${BACKUP_OUTPUT:?BACKUP_OUTPUT es obligatorio}"
temp_dir=$(mktemp -d "${RUNNER_TEMP:-${TMPDIR:-/tmp}}/backup-d1.XXXXXXXX")
success=0
cleanup() {
  rm -rf -- "$temp_dir"
  if [[ "$success" != 1 ]]; then rm -f -- "$BACKUP_OUTPUT"; fi
}
trap cleanup EXIT
trap 'exit 1' INT TERM
printf 'prueba de cifrado\n' > "$temp_dir/test.txt"
if ! age -R "$recipient_file" -o "$temp_dir/test.age" "$temp_dir/test.txt" > /dev/null 2>&1; then
  echo 'Falló la prueba de cifrado.' >&2; exit 1
fi
if ! WRANGLER_WRITE_LOGS=false pnpm --filter @fo/web exec wrangler d1 export DB --remote --env "$BACKUP_ENVIRONMENT" --output "$temp_dir/backup.sql" > "$temp_dir/wrangler.log" 2>&1; then
  echo 'Falló la exportación D1.' >&2; exit 1
fi
if ! age -R "$recipient_file" -o "$BACKUP_OUTPUT" "$temp_dir/backup.sql" > /dev/null 2>&1; then
  echo 'Falló el cifrado del respaldo.' >&2; exit 1
fi
rm -f -- "$temp_dir/backup.sql"
if [[ -n "${GITHUB_OUTPUT:-}" ]]; then printf 'path=%s\n' "$BACKUP_OUTPUT" >> "$GITHUB_OUTPUT"; fi
success=1
echo 'Respaldo cifrado creado.'
