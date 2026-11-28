# T07 — Checkpoint de reviewer

- Fecha: 2026-11-28 10:24 CST (America/Mexico_City)
- Feature: 001-api-mvp
- Tarea: T07
- Rol: reviewer
- Estado: hecho
- Rama: `feat/001-t07-ci`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T07`
- Commit base: `f626b8b2b1ae8887dc91336ce269396d2726a6e7`
- Último commit: `63bc23d8eab8eedc1e17b4ce89826efaa7cce7d3`
- Terminal Herdr: `t26` · Coordinador: `t1y`
- Sesión Codex: `01a222f6-9fe5-70a2-94e2-4f009915ceef` · Concord: `codex:ed9569d4`

## Avance
- [x] Leídos encargos reviewer/implementer, AGENTS.md, skills SDD/fechas, referencia reviewer, constitución, flujo SDD e índice ADR.
- [x] Verificados worktree y rama; árbol inicialmente limpio.
- [x] Concord registrado; solapamientos solo de directorio, checkpoints distintos.
- [x] Revisados diff e historial: solo workflow/checkpoint T07; autor y committer del usuario, Conventional Commits sin coautoría.
- [x] Contrastados tarjeta T07, CA-9, plan y ADR-0003/0006/0028: eventos, permisos, comandos en orden, versiones desde repo, caché y concurrencia correctos; sin secretos ni despliegue.
- [x] Ejecutadas instalación congelada, pruebas locales y verificación de acciones por red.
- [x] Emitido veredicto: aprobado, sin hallazgos de T07.
- [x] Coordinador informado por `hc send t1y`; Herdr confirmó `started: true` (turno 6) a las 10:24 CST.

## Archivos pendientes (sin commit)
- `specs/001-api-mvp/checkpoints/T07-review.md`: único archivo autorizado para esta revisión.

## Pruebas
| Comando | Resultado | Hora |
|---------|-----------|------|
| `pwd`, `git rev-parse --abbrev-ref HEAD`, `git status --short` | OK: worktree y rama esperados; árbol inicialmente limpio | 10:22 CST |
| `pnpm install --frozen-lockfile` | OK: instalación congelada, pnpm 11.4.0; lockfile sin cambios | 10:22 CST |
| `pnpm lint` | OK: ESLint, arquitectura por capas y formato | 10:23 CST |
| `pnpm typecheck` | OK: todos los paquetes; Svelte 0 errores y 0 avisos | 10:23 CST |
| `python3 -c 'import yaml; yaml.safe_load(open(".github/workflows/ci.yml"))'` | OK: YAML válido con PyYAML | 10:23 CST |
| `pnpm test` | OK: 3 pruebas en server; db/shared sin pruebas en esta base; aviso existente de renombre de pool-workers | 10:23 CST |
| `pnpm build` | OK: cliente/SSR y adapter-cloudflare | 10:23 CST |
| `git ls-remote --tags` para checkout v7, action-setup v6 y setup-node v7 | OK: las tres etiquetas mayores existen; releases estables verificadas por web | 10:23 CST |
| `pnpm audit --prod --audit-level high` | FALLA conocida (exit 1): GHSA-3r8g-jcqq-3p5j; 3 bajas, 2 moderadas, 1 alta; asignada a T17 por el encargo | 10:23 CST |
| Comprobación semántica con Python/PyYAML `BaseLoader` | OK: eventos, permisos, concurrencia, acciones, caché y comandos exactos en orden; sin omisiones por `if` ni `continue-on-error` | 10:23 CST |
| `scripts/sdd/check.sh` | OK: estructura SDD completa | 10:23 CST |
| `git diff --check`, `git diff --exit-code`, `git status --short` | OK: ningún cambio rastreado; únicamente este checkpoint nuevo | 10:23 CST |

## Evidencia de revisión
- Alcance `f626b8b..63bc23d`: únicamente `.github/workflows/ci.yml` y `checkpoints/T07.md`; 115 líneas añadidas. Commits `287cba8` y `63bc23d`: Conventional Commits en español, autor y committer `Draggodeidad <antonioimanol7@gmail.com>`, sin `Co-authored-by`.
- Workflow L3–6: `pull_request` y `push` limitado a `main`; L8–9: `contents: read`; L11–13: grupo por workflow/PR/ref y cancelación de ejecuciones anteriores.
- Workflow L20–32: checkout → pnpm desde `packageManager` (`pnpm@11.4.0`) → Node desde `.nvmrc` (`26.2.0`) con caché pnpm del lockfile raíz. `run_install: false` reserva la instalación para el paso congelado de L35.
- Workflow L35–50: install → lint → typecheck → test → build → audit, todos obligatorios. Sin referencias `secrets.*`, valores secretos, pasos de despliegue o permisos de escritura en el diff.
- Revisión general: T07 no añade TypeScript, entradas HTTP ni endpoints; capas/importaciones entre módulos, Zod, `requireRole` y matriz de permisos no cambian. `pnpm lint` confirma además arquitectura, y `pnpm typecheck` pasa con la configuración estricta existente.
- Fuentes primarias verificadas por red: [checkout v7.0.0](https://github.com/actions/checkout/releases/tag/v7.0.0), [pnpm/action-setup v6.0.0](https://github.com/pnpm/action-setup/releases/tag/v6.0.0), [setup-node v7.0.0](https://github.com/actions/setup-node/releases/tag/v7.0.0): releases estables existentes; además `git ls-remote` confirma `v7`, `v6`, `v7`.
- [Documentación de action-setup v6](https://raw.githubusercontent.com/pnpm/action-setup/v6/README.md) confirma lectura de `packageManager` al omitir `version` y que `run_install: false` evita instalar; [action.yml de setup-node v7](https://raw.githubusercontent.com/actions/setup-node/v7/action.yml) admite `.nvmrc`, caché pnpm y ruta del lockfile.
- Límite de verificación: revisión estática y comandos locales completos; no se ejecutó un run remoto de GitHub Actions. No hubo commits, push, servidores dev ni modificaciones de código durante la revisión.

## Bloqueo
Ninguno para T07. Se reprodujo GHSA-3r8g-jcqq-3p5j en la dependencia existente `@sveltejs/kit` 2.70.4 vía `better-auth`. El workflow fallará en audit hasta que T17 corrija las dependencias; el encargo excluye expresamente esta falla conocida de los hallazgos de T07.

## Siguiente acción
Coordinador: revisar este checkpoint e integrar los commits de T07 mediante el flujo SDD; resolver la auditoría en T17 y repetir `pnpm audit --prod --audit-level high` sobre la base corregida. Aviso de cierre ya enviado a `t1y`.

## Hallazgos
Sin hallazgos bloqueantes ni menores de T07. La auditoría conocida se documenta en Pruebas y Bloqueo por trazabilidad, sin contarse como defecto de esta tarea.

## Veredicto
**aprobado**. T07 cumple CA-9, su tarjeta, el plan y la constitución dentro de su alcance. La falla conocida de auditoría se mantiene visible y obligatoria en CI, y corresponde a T17 según el encargo del coordinador.
