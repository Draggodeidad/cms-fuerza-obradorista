#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
if [[ $# -ne 1 || ! $1 =~ ^T[0-9][0-9]$ ]]; then echo 'Uso: preview.sh TNN' >&2; exit 2; fi
port=$((5400 + 10#${1:1:2}))
vars="$root/apps/web/.dev.vars"
state="$root/apps/web/.wrangler"
[[ -f "$vars" ]] || { echo 'Falta .dev.vars; ejecuta dev-env.sh.' >&2; exit 1; }
mkdir -p "$state"
lock="$state/preview-lock"
mkdir "$lock" 2>/dev/null || { echo 'Ya hay un preview activo en este worktree.' >&2; exit 1; }
umask 077
backup="$lock/dev-vars"
pid=''
cleanup() {
  node "$root/apps/web/scripts/restore-preview.mjs"
  if [[ -n "$pid" ]]; then kill "$pid" 2>/dev/null || true; wait "$pid" 2>/dev/null || true; fi
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
cp "$vars" "$backup"
node - "$root/apps/web/scripts/restore-preview.mjs" "$$" <<'NODE'
const { spawn } = require('node:child_process');
const [script, parent] = process.argv.slice(2);
spawn(process.execPath, [script, '--watch', parent], { detached: true, stdio: 'ignore' }).unref();
NODE
node - "$vars" "$port" <<'NODE'
const fs = require('node:fs');
const [file, port] = process.argv.slice(2);
let data = fs.readFileSync(file, 'utf8');
for (const name of ['BETTER_AUTH_URL', 'PUBLIC_SITE_URL', 'MEDIA_BASE_URL']) {
  const pattern = new RegExp(`^${name}=.*$`, 'm');
  if (!pattern.test(data)) throw new Error(`Falta ${name} en .dev.vars`);
  data = data.replace(pattern, `${name}=http://127.0.0.1:${port}`);
}
fs.writeFileSync(file, data, { mode: 0o600 });
NODE
cd "$root/apps/web"
pnpm exec vite preview --host 127.0.0.1 --port "$port" --strictPort &
pid=$!
wait "$pid"
