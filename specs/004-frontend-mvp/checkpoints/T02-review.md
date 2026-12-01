# T02 — Checkpoint de reviewer

- Fecha: 2026-11-30 21:20 CST (America/Mexico_City)
- Feature: 004-frontend-mvp · Tarea: T02 · Rol: reviewer · Estado: hecho
- Rama: `feat/004-t02-tooling`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T02`
- Commit base: `9993f925b0247554dfea5ea67b01d5253038a79e`
- Último commit: `5b3fabdff2b0a2494146bd58cf37033f90f67a72`
- Terminal: desconocida · Sesión: `codex:1952ed54`

## Hallazgos

1. **Bloqueante — semilla interrumpida no se recupera** (`apps/web/scripts/seed-demo.ts:248`, `:293`). Si se interrumpe tras crear `album-demo-2` y antes de agregar fotos o publicar, la siguiente ejecución encuentra el álbum y lo omite: queda borrador vacío para siempre. Igualmente, una nota de las destinadas a archivarse interrumpida entre creación y archivo permanece borrador. Reproducir interrumpiendo en esos puntos y ejecutando de nuevo `dev-env.sh T02` sin `--reset`; contrastar estados y fotos. La reconciliación debe completar cada fase pendiente, no solo comprobar existencia. El primer álbum tiene una reparación parcial posterior, pero tampoco se publica allí.
2. **Bloqueante — 2FA interrumpido deja la semilla atrapada** (`apps/web/scripts/seed-demo.ts:177`). Si se interrumpe después de guardar `totpSecret` y antes de verificarlo, el siguiente login aún no solicita segundo factor y el `else if` omite la verificación; el admin queda sin 2FA y no puede completar operaciones administrativas. Reproducir deteniendo entre las líneas 187 y 188, y reejecutar sin reset. Reconciliar el estado real de 2FA y verificar el secreto ya persistido cuando falte activar el factor.
3. **Bloqueante — presupuesto puede declarar cero con JS cargado** (`scripts/frontend/bundle-budget.mjs:26`). Con `csr=false` el conjunto de archivos queda vacío sin inspeccionar `<script>` o `<link rel="modulepreload">` presentes en el HTML de la página o plantilla. Reproducir agregando un script externo local o preload JS a una página pública con `csr=false`: la herramienta informa 0 aunque el navegador descargue código. Medir también recursos iniciales emitidos en el HTML y sus dependencias. La comprobación solo examina `node.universal.csr`; SvelteKit instalado también resuelve `node.server.csr` (y la precedencia de cada nodo), por lo que `csr` en `+page.server` o `+layout.server` produce resultados incorrectos. SvelteKit no emite sus propios modulepreloads con CSR desactivado; el problema son recursos declarados en HTML y el valor efectivo del servidor.
4. **Bloqueante — detección de dependencias por texto produce falsos positivos** (`scripts/frontend/bundle-budget.mjs:14`, `:43`). Un chunk legítimo que contenga, por ejemplo, el texto «zodiaco» coincide con `/zod/i` y reprueba como si incluyera Zod. Reproducir incluyendo ese texto en JS inicial de una ruta con CSR; se confirmó la coincidencia con Node. Identificar módulos por el grafo/manifiesto de build y no por subcadenas del contenido minificado.
5. **Bloqueante — doble de Turnstile incompleto** (`apps/web/e2e/fixtures/turnstile.ts:9`). Solo implementa `render`, `reset`, `remove`; un consumidor que use `turnstile.ready(callback)` o `getResponse()` falla aunque el widget real los ofrece. Además llama el callback de éxito sincrónicamente dentro de `render`, antes de que el consumidor pueda guardar el ID devuelto. Reproducir invocando `ready` tras cargar el doble o guardando el ID al hacer `render` y leyéndolo en el callback. Implementar la superficie utilizada por el widget y entrega asíncrona; aún no hay componente de login que pruebe el doble.
6. **Bloqueante — Lighthouse puede aprobar métricas ausentes** (`scripts/frontend/lighthouse.mjs:43`, `:75`). Si LCP o CLS no tiene `numericValue`, el resultado es `undefined`, y `undefined >= límite` es falso; el informe puede aprobar sin medir el umbral. Reproducir evaluando esa comparación en Node o con un informe cuyo audit carezca del valor. Validar valores finitos y puntuaciones disponibles antes de aplicar umbrales.
7. **Sugerencia — permisos de cuentas existentes** (`apps/web/scripts/seed-demo.ts:82`). `writeFile` con `mode: 0o600` solo fija el modo al crear el archivo; si ya existe con permisos más amplios, no los corrige. Reproducir con un archivo local de cuentas preexistente de modo 0644 y reejecutar la semilla. Asegurar 0600 también al reutilizarlo, sin imprimir contenido.

No se repiten los cinco hallazgos ya comunicados en el encargo. La revisión de código no identificó defectos adicionales concretos en `lib/format`, `lib/media`, CSP ni `PRODUCT.md`; no se probaron exhaustivamente fechas históricas ni se validó una integración real futura del widget. No se encontraron archivos fuera del alcance en `git diff --name-only`.

## Veredicto
**cambios**. Los bloqueantes requieren corrección y revisión; la idempotencia solo se comprobó mediante inspección de las rutas de interrupción, no interrumpiendo la base real.

## Avance
- [x] Encargo, rol, rama y worktree verificados; diff y log revisados.
- [x] Contratos, seguridad, scripts y casos límite revisados; hallazgos con reproducción propuesta.
- [x] Puertos 5202 y 5402 sin procesos escuchando.

## Archivos pendientes (sin commit)
- `specs/004-frontend-mvp/checkpoints/T02-review.md` (este informe).

## Pruebas
| Comando | Resultado | Hora |
|---|---|---|
| `git diff --stat/--name-only 9993f92..HEAD` y `git log --oneline 9993f92..HEAD` | Alcance y commits inspeccionados | 21:19 CST |
| `git check-ignore` para `.dev.vars`, cuentas y `.auth` y `stat` | Ignorados; archivos locales presentes con modo 600 | 21:20 CST |
| `ss -ltn '( sport = :5202 or sport = :5402 )'` | Sin listeners | 21:20 CST |
| Node: regex y comparación de `undefined` | «zodiaco» coincide y LCP ausente no rebasa umbral | 21:20 CST |
| Inspección de `page_nodes.js` y `render.js` de SvelteKit instalado | Confirma precedencia server/universal y emisión condicional de preloads propios | 21:20 CST |

No se repitió la suite verde del coordinador, conforme al encargo. No se ejecutaron pruebas destructivas de interrupción ni se modificó código.

## Bloqueo
Ninguno.

## Siguiente acción
El coordinador verifica los hallazgos y despacha las correcciones al implementer.
