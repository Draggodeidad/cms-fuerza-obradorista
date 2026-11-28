#!/usr/bin/env bash
# Fecha y hora operativas en America/Mexico_City.
#   now.sh        -> 2026-11-26 22:47 CST (America/Mexico_City)
#   now.sh --iso  -> 2026-11-26T22:47:00-06:00
set -euo pipefail
export TZ=America/Mexico_City
if [[ "${1:-}" == "--iso" ]]; then
  date -Iseconds
else
  printf '%s (America/Mexico_City)\n' "$(date '+%Y-%m-%d %H:%M %Z')"
fi
