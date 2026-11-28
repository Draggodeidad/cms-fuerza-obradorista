# T05 — Checkpoint de reviewer

- Fecha: 2026-11-28 11:19 CST (America/Mexico_City)
- Feature: 001-api-mvp
- Tarea: T05
- Rol: reviewer
- Estado: hecho
- Rama: `feat/001-t05-auth`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T05`
- Commit base: `35b6795fba87a864437209c29de36ac2cbc9a86d`
- Último commit: `19ad41ed91699c2ca46c0ca7ce234ac1aa210f02`
- Terminal Herdr: `t2p`; coordinador `t1y`
- Sesión Codex: `01a22326-44ff-7cb0-9853-630c57c564df`; Concord `codex:950bcd7b`

## Avance
- [x] Encargo, AGENTS, referencia reviewer, constitución y procedimiento leídos; cwd y rama correctos.
- [x] Concord iniciado; solapamientos limitados a directorio con checkpoints distintos.
- [x] Árbol inicial limpio; diff y commits enumerados.
- [x] Revisar comportamiento y trazabilidad normativa.
- [x] Ejecutar instalación, suite, lint, typecheck, generación y migraciones desde cero.
- [x] Comprobar variantes HTTP y gate de raíz admin.
- [x] Reproducir omisión de auditoría en segundo factor; hallazgo bloqueante confirmado.
- [x] Confirmar cookie HTTPS; Vite detenido y puerto 5316 cerrado; estado local previo restaurado.

## Archivos pendientes (sin commit)
- `specs/001-api-mvp/checkpoints/T05-review.md`: único archivo editable, informe de revisión.

## Pruebas
| Comando | Resultado | Hora CST |
|---|---|---|
| `pnpm install --frozen-lockfile` | OK, lockfile sin cambios | 11:14 |
| `pnpm --filter @fo/server test -- auth` | OK: 18 pruebas | 11:14 |
| `pnpm test` | OK: shared 131, db 56, server 62 | 11:15 |
| `pnpm lint && pnpm typecheck` | OK: arquitectura, formato, TS y Svelte sin errores/avisos | 11:15 |
| `pnpm db:generate && git status --short packages/db` | OK: sin cambios de esquema ni archivos | 11:15 |
| Estado local previo movido fuera del worktree + `pnpm db:migrate:local` | OK: 0000, 0001 y 0002 desde cero | 11:15 |
| `pnpm db:seed-admin`, credenciales aleatorias solo en entorno del proceso | OK: admin local creado | 11:16 |
| HTTP real en Vite 5316 | Login 200, cookie HttpOnly/Lax; gates en `/api/admin`, `/api/admin/`, `/api/admin/users` → 403 TWO_FACTOR_REQUIRED; logout 200 | 11:16 |
| Matriz HTTP de rutas cerradas | 195 comprobaciones GET/POST/PUT/DELETE/OPTIONS, mayúsculas, doble barra, %2F, barra final y primer carácter codificado: ningún 2xx; 193 rechazos 403/404/405 y 2 respuestas 429 | 11:16 |
| Segundo factor con código inválido | REPRO H1: TOTP 401 INVALID_CODE y respaldo 401 INVALID_BACKUP_CODE; cero login_failed antes/después | 11:17 |
| Seed con contraseña corta, cuenta repetida y argumento extra | OK: exit 1 en cada caso; contraseña ausente de stdout/stderr | 11:18 |
| Cookie HTTPS con factory real + D1 local + siteverify interceptado | OK: 200, Secure/HttpOnly/SameSite=Lax | 11:19 |
| `scripts/sdd/check.sh` y `git diff --check` | OK | 11:18 |
| `ss -ltnp '( sport = :5316 )'` | Puerto cerrado tras SIGINT; estado previo de `.wrangler` restaurado | 11:19 |

La primera comprobación adicional de HTTPS con `node --import tsx --input-type=module` falló por `require is not defined` en el entorno de ejecución; repetida con `tsx -e` terminó correctamente. No fue un fallo del código revisado.

## Comprobaciones de revisión

- **Factory y opciones:** Better Auth instalado 1.7.28; instancia por petición, sin estado de módulo de aplicación. Adaptador Drizzle/D1 sin transacciones; plugins admin/twoFactor/captcha; disableSignUp, mínimo 12, additionalFields con input:false; trustedOrigins y secret desde env. Cookie sin caché; HTTPS verificado arriba.
- **Límite y captcha:** 5/min por IP y endpoint, persistido en D1 y enabled:true; customRules cubren sign-in/* y two-factor/*. Fuente instalada confirma precedencia de customRules, normalización de IP y uso exclusivo de cf-connecting-ip. Pruebas comprueban persistencia entre factories, IP distinta, dos factores, captcha ausente/inválido y origen hostil. La [documentación oficial del limitador](https://better-auth.com/docs/concepts/rate-limit) concuerda; el código instalado determina el comportamiento revisado.
- **Rutas y gates:** matriz adicional sin bypass, incluida codificación de separadores; root `/api/admin` y variante con barra reciben TWO_FACTOR_REQUIRED. Suite cubre anon 401, editor en A 403 y admin con 2FA 200; flag temporal se conserva ante fallos y se limpia tras cambio válido. Auth permanece fuera de gates. Sin endpoint nuevo de negocio en este diff.
- **Bloqueo y 2FA:** sesión consulta D1 y descarta banned en `c.var.user`; suite comprueba login BANNED_USER y sesión existente rechazada en admin con 401. Admin no puede desactivar 2FA y editor sí. La revocación física de todas las sesiones al bloquear corresponde al servicio users de T08, aún fuera de esta tarea.
- **Auditoría y logs:** suite verifica login final, desafío pendiente sin login, captcha/contraseña fallidos, logout y ausencia de contraseña/cookie en logs. H1 identifica la cobertura ausente. Logger de aplicación solo serializa campos fijos y el logger de Better Auth está deshabilitado; códigos TOTP y de respaldo viajan en body. No se agregó una nueva prueba automatizada de captura de logs durante TOTP.
- **Seed y helpers:** seed usa credenciales de entorno/prompt, rechaza argv, valida longitud, no imprime contraseña y usa D1 local explícita. Se verificó vía entorno; no se ejercitó el prompt interactivo. Helpers crean usuarios por API y sesiones mediante login real; asAdmin verifica TOTP y repite login de dos factores; interceptor siteverify estricto rechaza otra red.
- **Esquema y alcance:** cambios coinciden con esquema del plugin instalado (verified, failedVerificationCount, lockedUntil, índice secret). Migración 0002 aditiva, journal/snapshot consistentes; 56 pruebas DB comparan las 15 tablas con database.sql. 0000/0001 y snapshots previos intactos. Generación sin drift. No repetí la CLI de Better Auth: contrasté su resultado registrado por implementer con schema del runtime instalado y migraciones.
- **Arquitectura y Git:** 17 archivos del diff dentro del alcance/ampliaciones autorizadas; checker de capas pasa, sin any nuevo ni imports de repositorios ajenos. Cuatro commits Conventional Commits con autor y committer Draggodeidad <antonioimanol7@gmail.com>, sin Co-authored-by. Ningún .dev.vars comprometido. No se editó código, no hubo commits ni push durante la revisión.

## Hallazgos

### H1 — bloqueante — Fallos del segundo factor sin auditoría

- Ubicación: `packages/server/src/auth/handler.ts:15` (filtro), `:25` (escritura condicionada); `packages/server/src/auth/better-auth.ts:64` solo registra éxitos.
- Qué falla: `attempt` solo existe para POST `/sign-in/email`. Los rechazos de `/two-factor/verify-totp` y `/two-factor/verify-backup-code` nunca escriben `login_failed`. Un atacante con la contraseña puede probar el segundo factor sin que esos intentos aparezcan en la bitácora. Incumple ADR-0024 (cada login fallido), constitución I.4 y la auditoría de T05.
- Reproducción comprobada sobre HTTP real en 5316: crear admin local; iniciar sesión; activar y verificar TOTP; cerrar sesión; volver a iniciar con contraseña correcta y conservar la cookie del desafío (`twoFactorRedirect: true`); enviar `{ code: "000000000000" }` a ambos verificadores. Devuelven respectivamente 401 `INVALID_CODE` y 401 `INVALID_BACKUP_CODE`. Consultar `audit_log` filtrado por correo antes/después: en ambos casos solo `login = 1`, `logout = 1`; cero filas `login_failed`.
- Corrección sugerida: auditar los rechazos de ambos verificadores durante el login pendiente, incluidos los rechazos previos al endpoint por el limitador. Resolver el usuario desde el desafío validado cuando sea posible; no guardar códigos, cookies ni tokens. Distinguir el alta de 2FA con sesión de un intento de login. Añadir regresión para TOTP y código de respaldo inválidos y conservar la prueba de que el desafío pendiente no registra éxito.


## Veredicto
`cambios`: H1 debe corregirse antes de aprobar T05. Las pruebas existentes pasan; no cubren el login fallido por segundo factor.

## Bloqueo
Ninguno.

## Siguiente acción
Coordinador t1y: verificar H1 y devolver T05 al implementer para auditar fallos del segundo factor y añadir regresiones; después repetir `pnpm --filter @fo/server test -- auth` y despachar nueva revisión.
