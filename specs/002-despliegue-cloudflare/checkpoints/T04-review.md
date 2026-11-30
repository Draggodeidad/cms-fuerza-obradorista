# T04 — Checkpoint de reviewer

- Fecha: 2026-11-29 11:16 CST (America/Mexico_City)
- Feature: 002-despliegue-cloudflare
- Tarea: T04
- Rol: reviewer
- Estado: hecho
- Rama: `feat/002-t04-deploy-smoke`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T04`
- Commit base: `f197aaccae43920640b7d172157e0363405b4553`
- Último commit: `e003c391bb83bb05ff28cb1685bcee91a52928b3`
- Terminal Herdr: desconocida · Sesión Codex: `codex:1f937070`

## Avance
- [x] Encargo y rol leídos; worktree y rama verificados.
- [x] Revisados diff, criterios y pruebas solicitadas.

## Archivos pendientes (sin commit)
- `specs/002-despliegue-cloudflare/checkpoints/T04-review.md`

## Pruebas
| Comando | Resultado | Hora |
|---------|-----------|------|
| `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` | Verde; suite deploy incluida | 2026-11-29 11:16 CST (America/Mexico_City) |
| `node --test scripts/deploy-smoke.test.mjs` (dos veces) | Verde, 58/58 cada vez | 2026-11-29 11:15 CST (America/Mexico_City) |
| `pnpm --filter @fo/server test -- test/deploy/smoke.test.ts` | Verde, 4/4 | 2026-11-29 11:15 CST (America/Mexico_City) |

## Hallazgos
- **Menor — `scripts/deploy-smoke.mjs:58`:** se examinan solo grupos `User-agent: *`; un grupo específico puede permitir rastreo y el smoke da falso positivo. Reproducir sirviendo `User-agent: *\nDisallow: /\nUser-agent: Googlebot\nAllow: /\n` con el resto de respuestas correctas: robots se marca OK y el proceso sale 0, aunque Googlebot usa su grupo específico. Añadir prueba y comprobar los grupos específicos efectivos, o restringir el robots aceptado a una política que cierre también esos grupos. La cabecera noindex sigue siendo una protección independiente.

## Veredicto
**cambios** — corregir el falso positivo de robots; el coordinador determina su prioridad.

## Bloqueo
Ninguno.

## Siguiente acción
El coordinador verifica el hallazgo y encarga su corrección.

## Revisión inicial
- 2026-11-29 11:14 CST (America/Mexico_City): alcance del diff y autor/committer correctos; scripts y dependencias protegidos intactos. Leídos implementación, pruebas y criterios. Suite completa en curso; revisar reglas de robots y repetir pruebas específicas.
- 2026-11-29 11:14 CST (America/Mexico_City): reproducido que un grupo específico permisivo en robots pasa el smoke; análisis y pruebas específicas siguen en curso. Instalación frozen, lint y typecheck verdes; suite completa continúa.
- 2026-11-29 11:15 CST (America/Mexico_City): `node --test scripts/deploy-smoke.test.mjs` repetida dos veces, 58/58 verdes en ambas (15.3 s cada una). Prueba Hono y suite completa aún en curso.
- 2026-11-29 11:15 CST (America/Mexico_City): `pnpm --filter @fo/server test -- test/deploy/smoke.test.ts` verde, 4/4; fixture comprueba Origin, cuerpo, auditoría y snapshots U-9 sin pedir noindex. Suite completa continúa.
- 2026-11-29 11:15 CST (America/Mexico_City): suite general: shared 134/134, db 56/56, server 1176/1176 verdes; continúa harness deploy y falta build explícito.

## Cierre
- 2026-11-29 11:16 CST (America/Mexico_City): suite completa y build verdes. No se usó Cloudflare remoto ni servidor dev; validación real queda para el coordinador. Origin llega al servidor falso con fetch de Node. No se detectaron secretos reales ni cambios fuera del alcance en el diff.
