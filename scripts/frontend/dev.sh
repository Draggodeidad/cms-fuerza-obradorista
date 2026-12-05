#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
if [[ $# -ne 1 || ! $1 =~ ^T[0-9][0-9]$ ]]; then echo 'Uso: scripts/frontend/dev.sh TNN' >&2; exit 2; fi
if [[ ! -f "$root/apps/web/.dev.vars" ]]; then echo 'Falta .dev.vars; ejecuta primero scripts/frontend/dev-env.sh.' >&2; exit 1; fi
port=$((5200 + 10#${1:1:2}))
cd "$root"
pnpm --filter @fo/web exec svelte-kit sync
exec pnpm --filter @fo/web exec vite dev --host 127.0.0.1 --port "$port" --strictPort
