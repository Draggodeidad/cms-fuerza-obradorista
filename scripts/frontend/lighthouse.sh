#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
if [[ ! ${1:-} =~ ^T[0-9][0-9]$ ]]; then echo 'Uso: scripts/frontend/lighthouse.sh TNN [ruta ...]' >&2; exit 2; fi
task="$1"; shift
port=$((5400 + 10#${task:1:2}))
cd "$root"
scripts/frontend/dev-env.sh "$task"
pnpm build
node - "$port" <<'NODE'
const net = require('node:net');
const server = net.createServer();
server.on('error', () => { console.error('El puerto de preview ya está ocupado.'); process.exitCode = 1; });
server.listen(Number(process.argv[2]), '127.0.0.1', () => server.close());
NODE
"$root/apps/web/scripts/preview.sh" "$task" > /dev/null 2>&1 &
pid=$!
trap 'kill "$pid" 2>/dev/null || true; node "$root/apps/web/scripts/restore-preview.mjs"; wait "$pid" 2>/dev/null || true' EXIT
for ((i=0; i<60; i++)); do
  if curl --silent --fail -o /dev/null "http://127.0.0.1:$port/"; then break; fi
  if ! kill -0 "$pid" 2>/dev/null; then echo 'No se pudo iniciar preview.' >&2; exit 1; fi
  sleep 1
done
node scripts/frontend/lighthouse.mjs "$task" "$@"
