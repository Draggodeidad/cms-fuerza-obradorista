# T03 — Checkpoint de reviewer

- Fecha: 2026-12-01 10:44 CST (America/Mexico_City)
- Feature: 004-frontend-mvp
- Tarea: T03
- Rol: reviewer
- Estado: hecho
- Rama: `feat/004-t03-session`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T03`
- Commit base: `4a3ee4eda78933b873100acd379d54ca110bf765`
- HEAD: `9a99d3465ab296a227f69b67a4bd3308267f344b`
- Coordinador: `t6g` · Sesión: `codex:96a90037`

## Avance
- [x] Encargo, rol, rama y worktree verificados; Concord registrado.
- [x] Revisar diff, contratos, seguridad y diseño; ejecutar pruebas y registrar límites.

## Pruebas
Pendientes.

## Bloqueo
Ninguno.

## Siguiente acción
Inspeccionar el diff y documentos aplicables.

## Registro de avance
- 10:45 CST: diff y contratos principales inspeccionados; Vitest 30/30, tokens y test:deploy 117/117 correctos. E2E en curso; se revisarán sus fallos.
- 10:46 CST: E2E T03 aislado 18/18; preview `@csp` falla al no encontrar el estado listo en `/dev/ui`. Inspección HTTP de desarrollo y preview realizada.

## Hallazgos

**Veredicto: cambios.** Además de lo ya comunicado por el coordinador, se encontraron:

1. **Bloqueante — el cliente oficial de auth no puede usar el mapeador** (`apps/web/src/lib/api-client/index.ts:12`, `:34`). `createAuth().signIn.email(...)` devuelve `{data, error}`, no un `Response` con `ok`, `headers` y `json()`: pasarlo a `call` falla el contrato de tipos y, forzado, no traduce el error. Reproducir con credenciales incorrectas o 429 mediante el cliente documentado en `docs/api/auth.md`; no existe función exportada para mapear ese resultado. CA-29 exige un solo camino para ambas envolturas. Adaptar el cliente oficial o extraer un mapeador común que reciba también sus errores, incluido el estado y `X-Retry-After`, y probarlo con llamadas reales.
2. **Bloqueante — respuesta 200 no JSON se presenta como éxito tipado** (`apps/web/src/lib/api-client/index.ts:48`). `call(Promise.resolve(new Response('html', {status: 200})))` retorna `{ok:true,data:undefined}` pese a `T`, de modo que una pantalla puede acceder a datos inexistentes. Diferenciar 204 sin cuerpo de JSON inválido en 2xx y devolver `unexpected` con request-id para este último; probar ambos casos. CA-29 exige cubrir cuerpo no JSON.
3. **Bloqueante — Turnstile puede quedar cargando indefinidamente y usa idioma automático** (`apps/web/src/lib/components/admin/turnstile/loader.ts:12`, `turnstile.svelte:17`). Si la descarga no dispara `load` ni `error`, la promesa no termina y no aparece Reintentar; tampoco se configura `language: 'es'`, por lo que el widget puede mostrarse en otro idioma. Simular una petición pendiente y un navegador en inglés. Añadir tiempo límite con limpieza y recuperación, y fijar español; cubrir también montaje doble, desmontaje, expiración, error y reintento con token nuevo. La caducidad limpia el token, pero deja `loading` sin control explícito de recuperación si el proveedor no renueva.
4. **Bloqueante — fallo de relectura de gate queda silencioso** (`apps/web/src/routes/admin/+layout.svelte:12`). Tras un 403 de gate, si `get-session` falla, el catch no informa ni ofrece reintento y el usuario permanece en un panel que ya no puede operar. Reproducir devolviendo gate real y después 500 o desconexión en `get-session`. Conservar el trabajo e indicar error recuperable con reintento; no tratar el fallo como sesión anónima.
5. **Bloqueante — la suite existente falla por el cambio de CSP** (`apps/web/vite.config.ts:44`, `apps/web/e2e/t02-tooling.e2e.ts:69`). En ejecución amplia, la prueba de T02 intenta cargar Turnstile en `/` y falla en ambos tamaños porque la CSP pública lo prohíbe. Mantener la política pública y trasladar la prueba a una superficie autorizada o ajustar su fixture; coordinar el cambio fuera del alcance de T03. Resultado: 38 pasaron, 2 omitidas y 4 fallaron; dos fallos de catálogo de esa ejecución coincidieron con la construcción y no se reprodujeron en T03 aislado.
6. **Bloqueante — CSP de producción bloquea estilos dinámicos de Bits UI** (`apps/web/vite.config.ts:45`). `style-src 'self'` en preview no autoriza elementos `<style>` sin nonce; el PIN de Bits UI crea uno dinámicamente (`bits-ui/dist/bits/pin-input/pin-input.svelte.js:204`). Abrir un PIN input en una ruta CSR de panel bajo preview y observar `securitypolicyviolation`; el permiso `style-src-attr` solo cubre atributos. Proveer estilo externo o una solución compatible con nonce y verificar los componentes reales y Sonner en build. La prueba preview `@csp` actual no llegó a esa comprobación: falla esperando el catálogo `/dev/ui`.

## Contrato y seguridad revisados
- `fieldErrors` cubre las emisiones reales del validador y `{fields: string[]}`; `mediaErrors` y `missingRequirements` coinciden con los servicios. `hc<AppType>` sí se usa para construir el cliente; la firma genérica de `call` no verifica el JSON exitoso.
- `safeRedirectTo` restringe origen y ruta, rechaza barras invertidas, controles y codificaciones directas peligrosas. No se confirmó un escape de origen con doble codificación, mayúsculas, `@` o unicode; falta prueba de navegador para variantes doblemente codificadas.
- `event.fetch` preserva la llamada interna; las pruebas de roles y expiración pasaron. El hook conserva contexto de petición propio y no se detectó captura de `env` ni usuario en módulos nuevos. La carga compartida de Turnstile contiene estado del recurso, no datos de petición.
- HTTP en 5203 y 5403: `/`, `/admin/login`, `/admin`, 404 y `/admin/__data.json`. HTML con CSP, `script-src` sin `unsafe-*`, cabeceras generales y `private, no-store` en panel; nonces diferentes entre documentos de panel. `__data.json` no lleva CSP, sí `no-store`; no es documento HTML. En desarrollo `style-src` incluye `unsafe-inline` por Vite; en preview queda `'self'`. No se verificó una respuesta HTML 500 inducida ni un redirect HTTP real con cabeceras; no afirmar cobertura completa.
- El doble del E2E no modela red colgada, expiración, uso único ni idioma; no se verificaron esos comportamientos con Cloudflare real.

## Pruebas
| Comando | Resultado |
|---|---|
| `pnpm --filter @fo/web test` | 15 archivos, 30 pruebas correctas. |
| `pnpm frontend:tokens` | Correcto. |
| `pnpm test:deploy` | Build y 117 pruebas correctas. |
| `FO_TASK=T03 pnpm --filter @fo/web test:e2e t03-` | 18/18 correctas en ejecución aislada; un intento previo falló en globalSetup con 403 transitorio. |
| `FO_TASK=T03 pnpm --filter @fo/web test:e2e -- t03-` | Ejecutó la suite amplia por el separador; 38 correctas, 2 omitidas, 4 fallidas, detalle arriba. |
| `FO_TASK=T03 FO_PREVIEW=1 pnpm --filter @fo/web test:e2e --grep @csp --project=preview` | Falló: no encontró «Verificación lista» en `/dev/ui`; no certifica CSP de build. |

## Skills
⚠️ DEGRADED: single-context (subagentes prohibidos por AGENTS.md)

| Skill | Procedimiento | Resultado |
|---|---|---|
| Taste Skill | Bordes, sistema, textos, teclado y objetivos; evidencia y E2E | El coordinador ya señaló problemas visuales; no duplicados aquí. |
| Impeccable | context, craft-floor, mode-operate, audit, critique A/B y detect | detect `[]`; revisión parcial: accesibilidad 2/4, rendimiento 3/4, tema 3/4, responsive 3/4, integridad 2/4. El estado de red y la verificación de preview requieren corrección. |
| Emil / review-animations | Checklist y STANDARDS | No se identificó animación nueva propia para evaluar; Sonner usa componente existente. No se verificó movimiento visual en preview. |

| Antes | Después | Por qué |
|---|---|---|
| Sin movimiento propio nuevo comprobado | Sin cambio propuesto | No hay evidencia suficiente para atribuir una regresión de movimiento a este diff. |

- Corregido: nada; reviewer de solo lectura.
- Descartado: modo oscuro por S-53; `ease-in` de salida por `DESIGN.md`.
- Propuestas a DESIGN.md / AGENTS.md: ninguna.
- Questions skipped: encargo no interactivo.

## Siguiente acción
Coordinador: verificar hallazgos, asignar correcciones y repetir E2E/CSP en desarrollo y build.
