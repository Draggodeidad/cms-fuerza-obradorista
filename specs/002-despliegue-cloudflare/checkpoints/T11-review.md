# T11 — Checkpoint de reviewer

- Fecha: 2026-11-29 11:39 CST (America/Mexico_City)
- Feature: 002-despliegue-cloudflare
- Tarea: T11
- Rol: reviewer
- Estado: hecho
- Rama: `feat/002-t11-dev-noindex`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T11`
- Commit base: `88e12b27951e4e78ded937145e2f77d92d1405ef`
- Último commit: `2b27cff`
- Terminal Herdr: `t4r` · Sesión Codex: `codex:bf0a0bd0`

## Avance
- [x] Encargo y rol leídos; rama y worktree verificados.
- [x] Diff, criterios y commits inspeccionados; alcance correcto.
- [x] Pruebas y revisión HTTP completadas; veredicto documentado.

## Archivos pendientes (sin commit)
- `specs/002-despliegue-cloudflare/checkpoints/T11-review.md`

## Pruebas
| Comando | Resultado | Hora |
|---------|-----------|------|
| `node --import tsx --test scripts/dev-headers.test.mjs` (dos veces) | PASS en ambas; `pgrep -af '[v]ite'` sin procesos | 2026-11-29 11:38 CST (America/Mexico_City) |

| `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm build` | PASS | 2026-11-29 11:38 CST (America/Mexico_City) |
| `cmp` de `_headers` y `worker/wrangler.json` con referencia del implementer en `/tmp` | PASS, idénticos | 2026-11-29 11:38 CST (America/Mexico_City) |

| `pnpm test:deploy` | PASS: 112 pruebas | 2026-11-29 11:39 CST (America/Mexico_City) |
| Inspección HTTP dev y preview en puertos efímeros | PASS: robots, HTML, API y 404 con un solo noindex; recurso Vite dev también. Preview requirió interrumpir el proceso exploratorio tras cerrar HTTP. | 2026-11-29 11:39 CST (America/Mexico_City) |

## Hallazgos
- **menor — `scripts/dev-headers.test.mjs:14`:** `process.chdir(webRoot)` no se restaura, tampoco si falla `createServer`. Hoy Node aísla cada archivo en un proceso y `pnpm test:deploy` pasó; con aislamiento desactivado, una prueba posterior que resuelva rutas relativas desde la raíz usaría `apps/web` y podría fallar. Reproducción: ejecutar la prueba con aislamiento de archivos desactivado junto a otra que compruebe el cwd inicial. Corrección: guardar `process.cwd()` y restaurarlo en un `finally` exterior que también cubra `createServer`; conservar el cierre del servidor en su `finally`.

La expresión regular puede aceptar cadenas como `not-noindex` o una directiva limitada a otro agente; actualmente el middleware es el primero y no se observó un valor previo, por lo que no se acredita un fallo de las rutas actuales. El hook y Hono reemplazan la cabecera correctamente. Solo existe `robots.txt` en `static/`; se verificó además un recurso de Vite y una ruta inexistente. El servidor se cierra en el `finally` después de crearse. Sin secretos ni `.dev.vars` en el diff; commits convencionales en español con identidad requerida y sin coautoría.

## Veredicto
**aprobado**. Hallazgo menor de robustez futura; no bloquea el runner actual. El build coincide con los dos archivos de referencia guardados por el implementer antes del cambio.

## Bloqueo
Ninguno.

## Siguiente acción
Coordinador: valorar el hallazgo menor y ejecutar el smoke manual con migración y entorno local preparado.
