#!/usr/bin/env bash
# Crea rama y worktree de una tarea desde la punta de la rama de la feature.
#   new-worktree.sh <NNN-slug> <ID> <slug-corto> [rama-de-feature]
# Imprime: worktree, rama y commit base. Falla si spec/plan/tasks no están comprometidos.
set -euo pipefail
feature="${1:?NNN-slug}"; id="${2:?ID}"; slug="${3:?slug-corto}"
root="$(git rev-parse --show-toplevel)"
nnn="${feature%%-*}"
feature_branch="${4:-feat/${feature}}"
id_lc="$(tr '[:upper:]' '[:lower:]' <<<"$id")"
branch="feat/${nnn}-${id_lc}-${slug}"
wt_root="$(dirname "$root")/$(basename "$root").worktrees"
wt="${wt_root}/${nnn}-${id}"

git -C "$root" rev-parse --verify --quiet "$feature_branch" >/dev/null \
  || { echo "no existe la rama $feature_branch" >&2; exit 1; }
base="$(git -C "$root" rev-parse "$feature_branch")"
for f in spec.md plan.md tasks.md; do
  git -C "$root" cat-file -e "${base}:specs/${feature}/${f}" 2>/dev/null \
    || { echo "specs/${feature}/${f} no está en ${feature_branch} (${base:0:9})" >&2; exit 1; }
done

mkdir -p "$wt_root"
if [[ -d "$wt" ]]; then
  echo "el worktree ya existe: $wt (se reutiliza)" >&2
else
  if git -C "$root" rev-parse --verify --quiet "$branch" >/dev/null; then
    git -C "$root" worktree add "$wt" "$branch" >&2
  else
    git -C "$root" worktree add -b "$branch" "$wt" "$base" >&2
  fi
fi

actual_branch="$(git -C "$wt" rev-parse --abbrev-ref HEAD)"
[[ "$actual_branch" == "$branch" ]] || { echo "rama inesperada en $wt: $actual_branch" >&2; exit 1; }
printf 'worktree=%s\nbranch=%s\nbase=%s\nhead=%s\n' "$wt" "$branch" "$base" "$(git -C "$wt" rev-parse HEAD)"
