#!/usr/bin/env bash
# Valida la estructura SDD del repo. Sale con 1 si falta algo.
set -uo pipefail
root="$(git rev-parse --show-toplevel)"; cd "$root"; fail=0
need=(AGENTS.md CLAUDE.md MEMORY.md README.md docs/constitution.md docs/sdd-workflow.md
  .agents/skills/local-dates/SKILL.md .agents/skills/sdd/SKILL.md
  .agents/skills/sdd/references/planner.md .agents/skills/sdd/references/implementer.md
  .agents/skills/sdd/references/reviewer.md .claude/agents/coordinator.md
  .claude/commands/feature.md .claude/commands/sdd-spec.md .claude/commands/sdd-plan.md
  .claude/commands/sdd-tasks.md .claude/commands/sdd-implement.md .claude/commands/sdd-resume.md
  .claude/settings.json .claude/skills/local-dates/SKILL.md .claude/skills/sdd/SKILL.md
  specs/_templates/spec.md specs/_templates/plan.md specs/_templates/tasks.md
  specs/_templates/checkpoint.md specs/_templates/checkpoint-worker.md specs/_templates/dispatch.md)
for f in "${need[@]}"; do [[ -s "$f" ]] || { echo "FALTA $f"; fail=1; }; done
python3 -m json.tool .claude/settings.json >/dev/null || { echo "settings.json inválido"; fail=1; }
for f in .claude/agents/*.md .claude/commands/*.md .claude/skills/*/SKILL.md .agents/skills/*/SKILL.md; do
  head -1 "$f" | grep -q '^---$' || { echo "sin frontmatter: $f"; fail=1; }
done
grep -q '^name: coordinator$' .claude/agents/coordinator.md || { echo "coordinator sin name"; fail=1; }
for s in scripts/sdd/*.sh; do bash -n "$s" || { echo "sintaxis: $s"; fail=1; }; done
for p in .opencode opencode.json opencode.jsonc; do [[ -e "$p" ]] && { echo "queda $p"; fail=1; }; done
# Solo archivos del repo (rastreados o sin ignorar): node_modules, .wrangler, builds, etc. quedan fuera.
oc=(git grep --untracked -niI 'opencode' -- . ':!scripts/sdd/check.sh' ':!MEMORY.md')
if "${oc[@]}" >/dev/null; then
  echo "referencias a OpenCode:"; "${oc[@]}"; fail=1
fi
[[ $fail -eq 0 ]] && echo "OK: estructura SDD completa"
exit $fail
