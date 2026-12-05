#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
if [[ ! ${1:-} =~ ^T[0-9][0-9]$ || $# -gt 2 || ( $# -eq 2 && $2 != --check ) ]]; then echo 'Uso: scripts/frontend/screenshots.sh TNN [--check]' >&2; exit 2; fi
lower="$(printf '%s' "$1" | tr '[:upper:]' '[:lower:]')"
file="$root/apps/web/e2e/shots/$lower.shots.ts"
[[ -f "$file" ]] || { echo "Falta $file" >&2; exit 1; }
if [[ ${2:-} == --check ]]; then
  mapfile -t names < <(sed -n 's@^// screenshot: \([a-zA-Z0-9_-]*\)$@\1@p' "$file")
  ((${#names[@]})) || { echo 'No hay capturas declaradas.' >&2; exit 1; }
  for name in "${names[@]}"; do for width in 375 1280; do
    [[ -s "$root/specs/004-frontend-mvp/evidence/$1/$name-$width.jpg" ]] || { echo "Falta captura $name-$width.jpg" >&2; exit 1; }
    [[ $(wc -c < "$root/specs/004-frontend-mvp/evidence/$1/$name-$width.jpg") -le 307200 ]] || { echo "Captura demasiado grande: $name-$width.jpg" >&2; exit 1; }
  done; done
else
  cd "$root"
  FO_SHOTS=1 FO_TASK="$1" pnpm --filter @fo/web exec playwright test --project=shots "$lower.shots.ts"
fi
