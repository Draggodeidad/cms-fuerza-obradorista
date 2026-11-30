#!/usr/bin/env bash
# Lanza un worker en Herdr (hc) con su encargo y le da un pane.
#   dispatch.sh <nombre-terminal> <cwd> <encargo.md> [resume <id>]
# Worker: Codex por defecto. SDD_WORKER=claude lanza el relevo (agente sdd-worker,
# Sonnet, esfuerzo medium) cuando Codex no tiene cuota (docs/sdd-workflow.md §9).
# Verifica cwd y rama antes de lanzar. Imprime la respuesta JSON de hc run.
set -euo pipefail
name="${1:?nombre}"; cwd="${2:?cwd}"; brief="${3:?encargo.md}"; shift 3
[[ -d "$cwd" ]] || { echo "no existe cwd: $cwd" >&2; exit 1; }
[[ -f "$brief" ]] || { echo "no existe encargo: $brief" >&2; exit 1; }
brief="$(realpath "$brief")"

expected_branch="$(sed -n 's/^- Rama: `\(.*\)`.*/\1/p' "$brief" | head -1)"
actual_branch="$(git -C "$cwd" rev-parse --abbrev-ref HEAD)"
if [[ -n "$expected_branch" && "$expected_branch" != "$actual_branch" ]]; then
  echo "rama de $cwd es $actual_branch, el encargo pide $expected_branch" >&2; exit 1
fi

coord="${HC_TERMINAL_ID:-desconocida}"
task="Eres un worker SDD. Lee y ejecuta el encargo $brief. Antes de editar: lee AGENTS.md y la referencia de tu rol, verifica pwd y rama, y escribe tu checkpoint. Coordinador: terminal $coord. Informa con hc send $coord cuando termines o te bloquees."

case "${SDD_WORKER:-codex}" in
  codex)
    cmd=(codex --no-daemon)
    if [[ "${1:-}" == "resume" ]]; then
      cmd=(codex resume --no-daemon "${2:?id de sesión}")
    fi ;;
  claude)
    [[ -f "$cwd/.claude/agents/sdd-worker.md" ]] \
      || { echo "falta .claude/agents/sdd-worker.md en $cwd" >&2; exit 1; }
    cmd=(claude --agent sdd-worker --model sonnet --effort medium --permission-mode auto --name "$name")
    if [[ "${1:-}" == "resume" ]]; then
      cmd+=(--resume "${2:?id de sesión}")
    else
      session="$(cat /proc/sys/kernel/random/uuid)"
      cmd+=(--session-id "$session")
      echo "sesión Claude: $session" >&2
    fi ;;
  *) echo "SDD_WORKER debe ser codex o claude" >&2; exit 1 ;;
esac

out="$(hc run --bg --outlive-parent --json --name "$name" --cwd "$cwd" \
  --label sdd.brief="$brief" "${cmd[@]}" "$task")"
echo "$out"
addr="$(python3 -c 'import json,sys; d=json.loads(sys.argv[1]); print(d.get("address") or d.get("terminal",{}).get("address",""))' "$out" 2>/dev/null || true)"
if [[ -n "$addr" ]] && command -v herdr-app >/dev/null; then
  # La ventana tarda un momento en ver la terminal nueva: reintenta.
  for i in 1 2 3 4 5; do
    herdr-app do terminal.keep "{\"terminal\":\"$addr\",\"place\":\"right\"}" >/dev/null 2>&1 && { echo "pane: $addr" >&2; break; }
    [[ $i -eq 5 ]] && echo "aviso: no se pudo dar pane a $addr (herdr-app do terminal.keep '{\"terminal\":\"$addr\",\"place\":\"right\"}')" >&2
    sleep 1
  done
fi
