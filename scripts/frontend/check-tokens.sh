#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "$0")/../.." && pwd)"
scan() {
  python3 - "$1" <<'PY'
import pathlib, re, sys
root = pathlib.Path(sys.argv[1])
patterns = {
 'hex': r'(?<![\w/])#[0-9a-fA-F]{3,8}\b',
 'color-function': r'\b(?:rgb|hsl|oklch)a?\s*\(',
 'arbitrary': r'(?<![\w-])(?:[\w-]+)-\[(?!&|--)[^\]]+\]',
 'font-family': r'\bfont-family\s*:',
 'box-shadow': r'\bbox-shadow\s*:',
 'style-attribute': r'\bstyle\s*=\s*["\'][^"\']*(?:\d+(?:px|rem|em|vh|vw)|#[0-9a-fA-F]{3,8}|(?:rgb|hsl|oklch)a?\s*\()',
 'style-color': r'\bstyle\s*=\s*["\'][^"\']*\b(?:color|background|border-color)\s*:\s*(?!var\()[a-zA-Z]+',
 'style-directive-color': r'\bstyle:(?:color|background|border-color)\s*=\s*["\'](?!var\()[a-zA-Z]+',
 'style-directive': r'\bstyle:(?:[^\s=]+)\s*=\s*(?:["\'][^"\']*(?:\d+(?:px|rem|em|vh|vw)|#[0-9a-fA-F]{3,8}|(?:rgb|hsl|oklch)a?\s*\()|\{[^}]+\})',
 'palette': r'(?<![\w-])(?:bg|text|border|ring|fill|stroke)-(?:red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|gray|grey|neutral|zinc|slate|stone|black|white)(?:-\d+)?\b',
 'shadow': r'(?<![\w-])shadow-(?:sm|md|lg|xl|2xl|xs)\b',
 'text-scale': r'(?<![\w-])text-(?:xs|sm|base|lg|xl|[2-9]xl)\b',
 'radius': r'(?<![\w-])rounded-(?:[trblse]{1,2}-)?(?:xl|[2-9]xl)\b',
 'dark': r'\bdark:', 'blur': r'\bbackdrop-blur(?:-[\w]+)?\b',
}
compiled = {name: re.compile(pattern) for name, pattern in patterns.items()}
errors=[]
for p in root.rglob('*'):
 if not p.is_file() or p.suffix not in {'.svelte', '.ts', '.css'} or p.name == 'app.css': continue
 for n, original in enumerate(p.read_text().splitlines(),1):
  line = re.sub(r'\b(?:href|d)\s*=\s*(["\']).*?\1','',original)
  if 'components/ui/' in p.as_posix():
   line = re.sub(r'(?:data|aria|not-aria|in-data|has-data)-\[[^\]]+\]', '', line)
   line = re.sub(r'\[&[^\]]+\]', '', line)
  for name, regex in compiled.items():
   if regex.search(line): errors.append(f'{p}:{n}: {name}: {original.strip()}')
if errors: print('\n'.join(errors)); sys.exit(1)
PY
}
if [[ "${1:-}" == '--self-test' ]]; then
  tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
  for sample in 'color:#abc' 'color:rgb(1 2 3)' 'color:hsl(1 2% 3%)' 'color:oklch(1 0 0)' 'class="w-[37px]"' 'font-family: serif' 'box-shadow: none' 'style="width:2px"' 'style:width="2px"' 'style:color="red"' 'style="color:red"' 'class="bg-red-500"' 'class="shadow-lg"' 'class="text-sm"' 'class="rounded-xl"' 'class="dark:bg-primary"' 'class="backdrop-blur"'; do
    printf '%s\n' "$sample" > "$tmp/bad.svelte"
    if scan "$tmp" >/dev/null; then echo "Autoprueba no detectó: $sample" >&2; exit 1; fi
  done
  rm "$tmp/bad.svelte"
  mkdir -p "$tmp/components/ui/demo"
  cat > "$tmp/components/ui/demo/good.svelte" <<'GOOD'
{#if ok}{#each items as item}{#key item}{#snippet example()}<a href="#contenido" class="data-[state=open]:bg-primary [&>svg]:size-md">Ir</a>{/snippet}{/key}{/each}{/if}
<a href="/dev/ui#t03" style:color="var(--color-primary)">Ir</a><svg><path d="M0 0 #abcdef" /></svg>
GOOD
  scan "$tmp"
  echo 'Autoprueba de tokens correcta.'
else
  scan "$root/apps/web/src"
fi
