#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
if [[ ! ${1:-} =~ ^T[0-9][0-9]$ || $# -gt 2 || ( $# -eq 2 && $2 != --reset ) ]]; then
  echo 'Uso: scripts/frontend/dev-env.sh TNN [--reset]' >&2; exit 2
fi
port=$((5200 + 10#${1:1:2}))
if [[ ${2:-} == --reset ]]; then rm -rf "$root/apps/web/.wrangler"; fi
vars="$root/apps/web/.dev.vars"
if [[ ! -f "$vars" ]]; then
  [[ -f "$root/.dev.vars.example" ]] || { echo 'Falta .dev.vars.example.' >&2; exit 1; }
  umask 077
  node - "$root/.dev.vars.example" "$vars" <<'NODE'
const fs = require('node:fs');
const { randomBytes } = require('node:crypto');
const [source, target] = process.argv.slice(2);
const example = fs.readFileSync(source, 'utf8');
if (!/^BETTER_AUTH_SECRET=.*$/m.test(example)) throw new Error('La plantilla no contiene BETTER_AUTH_SECRET.');
fs.writeFileSync(target, example.replace(/^BETTER_AUTH_SECRET=.*$/m, `BETTER_AUTH_SECRET=${randomBytes(32).toString('hex')}`), { mode: 0o600, flag: 'wx' });
NODE
fi
chmod 600 "$vars"
# Update only URL bindings, preserving the secret across idempotent runs.
node - "$vars" "$port" <<'NODE'
const fs = require('node:fs');
const [file, port] = process.argv.slice(2);
let data = fs.readFileSync(file, 'utf8').replace(/^(?:BETTER_AUTH_URL|PUBLIC_SITE_URL|MEDIA_BASE_URL)=.*\n?/gm, '');
for (const name of ['BETTER_AUTH_URL', 'PUBLIC_SITE_URL', 'MEDIA_BASE_URL']) data += `${name}=http://127.0.0.1:${port}\n`;
fs.writeFileSync(file, data, { mode: 0o600 });
NODE
cd "$root"
pnpm db:migrate:local
pnpm db:seed-demo
