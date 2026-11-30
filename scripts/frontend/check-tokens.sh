#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "$0")/../.." && pwd)"
scan() {
  python3 - "$1" <<'PY'
import pathlib, re, sys
root = pathlib.Path(sys.argv[1])
patterns = [re.compile(r'#[0-9a-fA-F]{3,8}\b'), re.compile(r'\b(?:rgb|hsl|oklch)a?\s*\('), re.compile(r'\b(?:font-family|box-shadow)\s*:'), re.compile(r'(?<![\w-])(?:[\w-]+)-\[(?!&|--)[^\]]+\]'), re.compile(r'style\s*=\s*["\'][^"\']*\b\d+(?:px|rem|em)')]
errors = []
for p in root.rglob('*'):
    if not p.is_file() or p.suffix not in {'.svelte', '.ts', '.css'} or p.name == 'app.css': continue
    for n, line in enumerate(p.read_text().splitlines(), 1):
        if 'components/ui/' in p.as_posix():
            line = re.sub(r'(?:data|aria|not-aria|in-data|has-data)-\[[^\]]+\]', '', line)
            line = re.sub(r'\[&[^\]]+\]', '', line)
        if any(pattern.search(line) for pattern in patterns): errors.append(f'{p}:{n}: {line.strip()}')
if errors:
    print('\n'.join(errors)); sys.exit(1)
PY
}
if [[ "${1:-}" == '--self-test' ]]; then
  tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
  printf '<div class="bg-[#fff]"></div>\n' > "$tmp/bad.svelte"
  if scan "$tmp" >/dev/null; then echo 'La autoprueba no detectó un token inválido.' >&2; exit 1; fi
  printf '<div class="bg-primary"></div>\n' > "$tmp/bad.svelte"
  scan "$tmp"
  echo 'Autoprueba de tokens correcta.'
else
  scan "$root/apps/web/src"
fi
