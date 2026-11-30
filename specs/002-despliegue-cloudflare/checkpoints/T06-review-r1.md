# T06 — Checkpoint de reviewer R1

- Fecha: 2026-11-29 11:44 CST (America/Mexico_City)
- Feature: 002-despliegue-cloudflare
- Tarea: T06
- Rol: reviewer
- Estado: hecho
- Rama: `feat/002-t06-backup`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T06`
- Commit base: `88e12b27951e4e78ded937145e2f77d92d1405ef`; diff R1: `9d055f9..de4ac28`
- Último commit: `de4ac28fbdcb00e4445de2ec3d2fd129d8fcaf6a`
- Terminal Herdr: coordinador `t4r` · Sesión Codex: `codex:555913de`

## Avance
- [x] Encargo y entorno verificados; revisión iniciada.
- [x] Diff, alcance, identidad y matriz de condiciones revisados.
- [x] Pruebas solicitadas y caso sin directorio del parser ejecutados.
- [x] Matriz: schedule habilitado ejecuta backup en main; deshabilitado ejecuta disabled; dispatch staging ejecuta backup en main; producción lista ejecuta backup en main; producción no lista ejecuta production_not_ready y falla. Fuera de main backup se omite por su filtro existente.

## Archivos pendientes (sin commit)
- `specs/002-despliegue-cloudflare/checkpoints/T06-review.md`: revisión anterior preexistente, solo lectura.
- `specs/002-despliegue-cloudflare/checkpoints/T06-review-r1.md`: este checkpoint en curso.

## Pruebas
| Comando | Resultado | Hora |
|---------|-----------|------|
| `node --test scripts/backup-d1.test.mjs` | PASS 5/5 | 2026-11-29 11:44 CST (America/Mexico_City) |
| `bash /home/dragodeidad/Documents/fuerza-obradorista/scripts/check-workflows.sh` | PASS | 2026-11-29 11:44 CST (America/Mexico_City) |
| Prueba estructural en copia temporal sin `node_modules` | FALLA: ENOENT, no se omite | 2026-11-29 11:44 CST (America/Mexico_City) |

## Bloqueo
ninguno

## Siguiente acción
Coordinador: verificar y encargar corrección del caso sin directorio `node_modules/.pnpm`.

## Hallazgos

- **menor — `scripts/backup-d1.test.mjs:113`**: si no existe `node_modules/.pnpm`, `readdirSync` lanza ENOENT antes de llegar a `t.skip`, por lo que la prueba falla en vez de omitirse con motivo cuando no hay parser. Reproducción: copiar la prueba y el workflow a un directorio temporal sin `node_modules` y ejecutar `node --test --test-name-pattern='workflow restringe' scripts/backup-d1.test.mjs`; falla en `scandir`. Corregir tratando la ausencia del directorio como parser ausente y llamar a `t.skip`, sin ocultar errores ajenos a esa ausencia.

## Veredicto
**cambios**: la omisión no cubre la ausencia del directorio. El job nuevo tiene la condición esperada, mensaje claro, `exit 1`, sin environment ni secretos ni interpolación de inputs en `run`; `backup` y `disabled` permanecen intactos. La prueba estructural comprueba el job cuando el parser está presente. El diff contiene solo los tres archivos permitidos; el commit tiene autor y committer del usuario y no incluye `Co-authored-by`.
