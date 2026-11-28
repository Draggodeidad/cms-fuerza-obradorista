#!/usr/bin/env bash
# Reconciliación para /sdd-resume: ramas, worktrees, checkpoints y terminales hc.
#   status.sh [NNN]
set -uo pipefail
root="$(git rev-parse --show-toplevel)"; filter="${1:-}"
echo "== $(bash "$root/scripts/sdd/now.sh")"
echo "== raíz: $root ($(git -C "$root" rev-parse --abbrev-ref HEAD) @ $(git -C "$root" rev-parse --short HEAD))"
git -C "$root" status --short
echo "== ramas feat/${filter}"
git -C "$root" branch --list "feat/${filter}*" -v
echo "== worktrees"
git -C "$root" worktree list --porcelain | awk '/^worktree /{print $2}' | while read -r wt; do
  [[ "$wt" == "$root" ]] && continue
  [[ -n "$filter" && "$(basename "$wt")" != "${filter}"* ]] && continue
  echo "-- $wt ($(git -C "$wt" rev-parse --abbrev-ref HEAD) @ $(git -C "$wt" rev-parse --short HEAD))"
  git -C "$wt" status --short
  for c in "$wt"/specs/*/checkpoints/*.md; do
    [[ -f "$c" ]] || continue
    printf '   %s: %s | %s\n' "${c#$wt/}" \
      "$(grep -m1 '^- Estado:' "$c" | sed 's/^- //')" \
      "$(awk '/^## Siguiente acción/{getline; while($0==""){getline}; print; exit}' "$c")"
  done
  sid="$(bash "$root/scripts/sdd/codex-session.sh" "$wt" | cut -d' ' -f1)"
  [[ -n "$sid" ]] && echo "   sesión Codex: $sid"
done
echo "== checkpoints del coordinador"
for c in "$root"/specs/${filter}*/checkpoint.md; do
  [[ -f "$c" ]] && printf '%s: %s\n' "${c#$root/}" "$(grep -m1 'Siguiente acción' "$c")"
done
echo "== terminales hc"
command -v hc >/dev/null && hc ls --json 2>/dev/null | python3 -c '
import json,sys
for t in json.load(sys.stdin).get("terminals",[]):
    print(" ", t.get("address"), t.get("name",""), t.get("agent",""), t.get("state"), t.get("status",""), t.get("cwd",""))' || echo "  hc no disponible"
