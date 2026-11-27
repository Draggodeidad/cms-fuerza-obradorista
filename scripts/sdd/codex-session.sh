#!/usr/bin/env bash
# ID de la sesión de Codex más reciente cuyo cwd es el directorio dado.
#   codex-session.sh <cwd>  -> <uuid>  <archivo>
set -euo pipefail
cwd="$(realpath "${1:?cwd}")"
sessions="${CODEX_HOME:-$HOME/.codex}/sessions"
find "$sessions" -name 'rollout-*.jsonl' -mmin -10080 -printf '%T@ %p\n' 2>/dev/null \
  | sort -rn | cut -d' ' -f2- | while read -r f; do
    meta="$(head -n1 "$f")"
    python3 -c '
import json,sys
d=json.loads(sys.argv[1]).get("payload",{})
if d.get("cwd")==sys.argv[2]:
    print(d.get("id",""), sys.argv[3]); sys.exit(0)
sys.exit(1)' "$meta" "$cwd" "$f" && break
  done || true
