# T05 — Checkpoint de reviewer

- Fecha: 2026-11-29 11:34 CST (America/Mexico_City)
- Feature: 002-despliegue-cloudflare
- Tarea: T05
- Rol: reviewer
- Estado: hecho
- Rama: `feat/002-t05-workflows`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T05`
- Commit base: `88e12b27951e4e78ded937145e2f77d92d1405ef`
- Último commit: `6da56d8dad575aaee44015a6558a0096c00c3400`
- Terminal Herdr: desconocida · Sesión Codex: `codex:a282d610`

## Avance
- [x] Encargo, instrucciones, worktree y rama verificados.
- [x] Diff y commits contrastados con alcance, spec, plan, ADR-0032 y constitución.
- [x] Checks, condiciones, secretos, orden, concurrencia y checksum revisados.
- [x] Pruebas solicitadas ejecutadas.
- El diff contiene únicamente los cuatro archivos autorizados y el checkpoint del implementer. Ambos commits tienen identidad del usuario, formato convencional en español y no incluyen coautoría. No se observaron secretos en el diff.
- La tabla de eventos del implementer coincide con las condiciones. El job de producción filtra main antes de resolver el environment; su protección y revisión requeridas deben ser configuradas y confirmadas por el usuario. Las ejecuciones de main tienen grupos globales únicos; solo PR cancela ejecuciones previas. Los grupos de job fijos son distintos del grupo global y serializan cada entorno sin cancelar el activo; GitHub puede sustituir trabajos pendientes, como reconoce el plan.
- Los checks conservan los pasos previos y agregan actionlint. No se pasan secretos al reusable. Las credenciales solo se exponen en migración y despliegue. Los pasos fallidos detienen los siguientes; build y verificación estricta preceden migración, deploy y smoke; producción exige además PRODUCTION_READY.
- El SHA literal coincide con el [archivo oficial de checksums de actionlint v1.7.7](https://github.com/rhysd/actionlint/releases/download/v1.7.7/actionlint_1.7.7_checksums.txt). El script limpia el temporal y usa curl, sha256sum y tar, disponibles en el runner Ubuntu previsto. La ejecución real de GitHub y la protección del environment quedan pendientes de confirmación externa.

## Archivos pendientes (sin commit)
- `specs/002-despliegue-cloudflare/checkpoints/T05-review.md`

## Pruebas
| Comando | Resultado | Hora |
|---------|-----------|------|
| `bash scripts/check-workflows.sh` | Correcto; checksum y actionlint | 2026-11-29 11:34 CST (America/Mexico_City) |
| `pnpm install --frozen-lockfile && pnpm lint` | Correcto | 2026-11-29 11:34 CST (America/Mexico_City) |
| Descarga del archivo oficial de checksums y comparación del SHA linux amd64 | Coincide `023070a287cd8cccd71515fedc843f1985bf96c436b7effaecce67290e7e0757` | 2026-11-29 11:34 CST (America/Mexico_City) |

## Bloqueo
ninguno

## Hallazgos
- **nota** — `.github/workflows/ci.yml:12`: al sustituir el job directo por un workflow reutilizable cambia el contexto visible del check requerido, previsto como `checks / checks` bajo CI. Reproducción: comparar el job directo anterior con la llamada al job `checks` de `checks.yml`; confirmar el nombre exacto en la primera ejecución del PR. Corrección sugerida: el usuario debe ajustar el check requerido en la protección de rama al nombre efectivo, sin desactivar la protección.

## Veredicto
**aprobado**. Sin hallazgos bloqueantes ni menores; la nota requiere atención al configurar la protección de rama.

## Siguiente acción
El coordinador verifica la nota e integra; el usuario confirma los environments y el check requerido en GitHub.
