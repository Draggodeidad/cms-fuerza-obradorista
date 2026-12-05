# T55 — Checkpoint de reviewer

- Fecha: 2026-12-04 23:36 CST (America/Mexico_City)
- Feature: 004-frontend-mvp · Tarea: T55 · Rol: reviewer
- Estado: hecho · Veredicto: **cambios**
- Rama: `feat/004-t55-session-under-load`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T55`
- Commit base: `5659d49` · HEAD revisado: `4d97393`
- Terminal coordinador: `t6g` · Sesión Codex: `codex:5b267f93`

## Hallazgos

1. **Bloqueante — causa del fallo original sin confirmar** — `apps/web/e2e/t55-session.e2e.ts:13`. Reproducción documentada en `checkpoints/T55.md`: antes del cambio 150 consultas directas de sesión desde una IP producen 429; en la suite completa previa ambos gates T05 pasaron, por lo que no se capturó el HTTP ni la traza del 500 intermitente original. La prueba nueva verifica el endpoint directamente, no navega por el gate, y muestra un mecanismo posible, no que fuera la causa original. El encargo exige confirmar la causa con traza o estado real y corregirla. Corrección: reproducir el fallo original instrumentado y correlacionar su estado/traza con la petición de sesión, o volver al coordinador para ajustar explícitamente ese criterio si no se logra reproducir. El E2E filtrado de esta revisión pasó, pero no establece causalidad.

2. **Bloqueante — consumo de sesión sin límite de aplicación** — `packages/server/src/auth/better-auth.ts:114`. Reproducido: prueba auth con 110 lecturas autenticadas y E2E con 150 respuestas 200 desde una IP. Deducido del código de Better Auth: con una cookie firmada válida cada solicitud llega a `findSession` en D1 y puede renovar o borrar la sesión; también puede repetirse una cookie firmada ya revocada. Sin cookie firmada retorna antes de consultar D1; la respuesta anónima no revela cuentas, por lo que no se ha demostrado enumeración ni amplificación de respuesta. Un titular de sesión o quien obtenga una cookie firmada puede consumir lecturas de D1 sin el límite anterior; no se verificó un control de infraestructura que lo compense. ADR-0010 establece limitación Better Auth en todos los entornos y prevé Rate Limiting de Cloudflare con dominio, no acredita protección actual de esta excepción; ADR-0034 mantiene el plan gratuito. Corrección: acordar con el coordinador una protección efectiva y verificable que soporte el tráfico legítimo (por ejemplo un límite específico adecuado o protección perimetral comprobada), registrar la decisión arquitectónica correspondiente y probar tanto ráfaga legítima como contención de abuso. No se afirma que se haya medido agotamiento de cuota.

## Comprobaciones adicionales

- Better Auth 1.7.28 compara por igualdad las reglas sin `*`; `/get-session` no coincide con prefijos. La clave es `IP|ruta`, por lo que otras rutas no comparten su cubeta. `/sign-in/*` y `/two-factor/*` conservan cinco intentos; `/change-password` conserva la regla especial de Better Auth y el resto las reglas aplicables. Las pruebas existentes confirman límites de login y 2FA; la regla de cambio de contraseña se verificó leyendo el código, no con una prueba de límite específica.
- La lista HTTP solo admite GET exacto de `/get-session`; el gate y login usan `readSession`. La navegación interna no repite la lectura según `t03`; no se encontró otra ruta auth llamada por cada navegación. Las operaciones de login, cambio de contraseña y cierre de sesión llaman sus propios endpoints solo en sus acciones.
- `readSession` incluye HTTP en el error. T55 crea contexto con IP propia y lo cierra. La captura opcional usa expansión de variable entre comillas; sin variable conserva exactamente el comando anterior. Los archivos del diff están dentro del alcance del implementer.

## Pruebas

| Comando | Resultado |
|---------|-----------|
| `pnpm --filter @fo/server test -- auth` | 267 aprobadas |
| `FO_TASK=T55 pnpm --filter @fo/web test:e2e t55- t03- t05- t15- t16- --workers=3` | 92 aprobadas |
| `pnpm lint` | aprobado |
| `pnpm typecheck` | aprobado; una advertencia previa en `password-form.svelte:39` |

## Archivos pendientes (sin commit)
- `specs/004-frontend-mvp/checkpoints/T55-review.md`: revisión final, sin commit.

## Bloqueo
Ninguno para la revisión; los hallazgos requieren resolución antes de integrar.

## Siguiente acción
El coordinador verifica los hallazgos y decide el siguiente encargo para confirmar la causa y proteger la lectura de sesión.
