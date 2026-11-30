# PLAN — Checkpoint de planner

- Fecha: 2026-11-29 01:18 CST (America/Mexico_City)
- Feature: 002-despliegue-cloudflare
- Tarea: PLAN
- Rol: planner
- Estado: hecho
- Rama: `feat/002-despliegue-cloudflare`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista`
- Commit base: `98ba82b`; punta esperada del despacho: `989c4c7`
- Último commit observado: `47cc090` (del coordinador; sin commits propios)
- Terminal Herdr: desconocida (coordinador `t4r`) · Sesión Codex: desconocida · Identidad Concord: `codex:6033e188`

## Avance
- [x] Leídos AGENTS.md, encargo, skill SDD, referencia planner, constitución, workflow, índice ADR, spec y MEMORY.
- [x] Verificados pwd y rama; coinciden. Concord 002-PLAN registrado. Solapamiento con coordinación solo de directorio y autorizado por el encargo exclusivo.
- [x] Revisar código, dependencias instaladas y documentación oficial; comprobar build/dry-run sin cuenta.
- [x] Escribir plan con evidencias, CA-1…CA-14, decisiones, riesgos y desglose T01…T09 (≤1 día; máximo tres frentes sin archivos compartidos).
- [x] Leer decisiones del coordinador en disco (U-9 ampliada/U-10), resolver Q-1/Q-2/Q-3 y documentar environment backup aprobado.
- [x] Verificar alcance, estructura y whitespace de los dos archivos; sin cambios de código ni commits.

## Archivos pendientes (sin commit)
- `specs/002-despliegue-cloudflare/checkpoints/PLAN.md`: checkpoint final, listo para revisión.
- `specs/002-despliegue-cloudflare/plan.md`: plan completo, listo para revisión del coordinador.
- Preexistente ajeno al alcance: `docs/frontend/` sin seguimiento. Se preserva; no se puede dejar limpio ese estado ajeno sin salir del encargo.

## Pruebas
| Comando | Resultado | Hora |
|---------|-----------|------|
| `pwd`, `git rev-parse --abbrev-ref HEAD`, `git log -3 --oneline` | Coinciden worktree, rama y punta del encargo | 01:05 CST |
| `hc --version`, `hc send --help` | hc 0.1.22, sintaxis de envío validada | 01:05 CST |
| `pnpm build` | PASS, salida adapter 9 | 01:06 CST |
| Build local + dry-run staging | PASS técnico pero bindings locales; se exige build seleccionado | 01:07 CST |
| `CLOUDFLARE_ENV=staging pnpm build` + dry-run staging fuera del repo | PASS, bindings staging (rellenos actuales, sin validar cuenta) | 01:07 CST |
| `CLOUDFLARE_ENV=production pnpm build` + dry-run production fuera del repo | PASS, bindings production actuales, sin validar cuenta | 01:09 CST |
| `pnpm --filter @fo/server test -- test/auth/auth.test.ts` | PASS: 1 archivo, 23 tests | 01:09 CST |
| `unstable_readConfig` local con fuente/env staging/useRedirectIfAvailable:false | PASS: selecciona staging aun con último build production | 01:18 CST |
| Estructura del plan (CA-1…CA-14, T01…T09, fences); `git diff --no-index --check /dev/null` sobre cada archivo | PASS, sin whitespace defectuoso | 01:18 CST |
| `git status --short` | Solo los dos archivos autorizados nuevos y docs/frontend/ preexistente ajeno | 01:18 CST |

## Bloqueo
ninguno vigente. U-9/U-10 y la ampliación del contador resolvieron los hallazgos. El estado ajeno preexistente se conserva y se informa como excepción al requisito de limpieza. Recursos/secretos/deploy siguen como acciones futuras del coordinador/usuario; este encargo solo entrega el plan.

## Siguiente acción
Coordinador t4r: revisar `specs/002-despliegue-cloudflare/plan.md`, registrar los ADR de decisiones explícitas, crear tasks.md con el desglose propuesto y obtener E1 (datos públicos staging) antes de despachar T01. El planner no hace commits ni toca tasks.md.

## Unidad 1 — código y contradicciones (01:06 CST)
- Revisados config, hooks, seed-admin, Hono, Better Auth 1.7.28, pruebas de auth, adapter-cloudflare 9.0.1 y documentación oficial de D1/Workers/GitHub.
- Bloqueo de diseño detectado: CA-6 exige cero escrituras, pero `auth/handler.ts:93-103` audita todo POST fallido de login (incluido `{}`). No se suprime auditoría ni se inventa una excepción. Se incluirá pregunta Q-1 en plan.
- Bloqueo de precedencia: `d1 export` requiere D1 Edit/Write según documentación oficial, contrario al token de solo lectura de ADR-0029. El coordinador debe actualizar su ADR (Q-2).
- Se informó a t4r por `hc send`; se continúa investigación y plan de los puntos independientes.
- Build en curso. Un dry-run ejecutado antes de terminar el build encontró salida intermedia (`output/client` ausente); se repetirá secuencialmente tras build completo y no se usará ese resultado como defecto de config.

## Unidad 2 — decisiones y build (01:08 CST)
- Leída spec actualizada desde disco: U-9 permite una fila `login_failed` por smoke, sin tocar auth; U-10 autoriza token separado D1 Edit y ADR nuevo del coordinador. Q-1/Q-2 anteriores resueltas; sin bloqueo vigente.
- `pnpm build`: PASS. `wrangler deploy --dry-run --env staging` posterior: PASS, pero selecciona bindings LOCALES si el build fue local. `CLOUDFLARE_ENV=staging pnpm build` + dry-run: PASS, bindings staging. Esto determina el flujo CI; no basta `--env` tras un build genérico.
- Adapter 9 crea `.svelte-kit/cloudflare/worker/index.js`, assets en `client`, y redirige Wrangler mediante `.wrangler/deploy/config.json`. No añadir main al config fuente. `_headers` debe estar en apps/web (el adapter rechaza static/_headers).
- Comprobados `wrangler --help` de D1 create/export/time-travel info/restore y R2 create. Ninguno tocó cuenta. `actionlint` y Go no disponibles en PATH; el plan fijará un binario/checksum en CI sin dependencia npm.
- Build de producción PASS; dry-run de producción en comprobación, siempre salida fuera del repo.

## Unidad 3 — plan redactado y comprobación de auth (01:15 CST)
- Redactados contexto, build, recursos, noindex, seed, smoke, CI, respaldo, recuperación y guía de actores con fuentes locales/oficiales.
- `pnpm --filter @fo/server test -- test/auth/auth.test.ts`: PASS, 1 archivo / 23 tests. Dry-run production tras build seleccionado: PASS (solo config actual; no valida recursos).
- Seed propuesto ajustado al requisito de `PROYECTO.md` §14: bindings remotos y batch Drizzle parametrizado, hash público oficial sin secreto BA. Evita SQL concatenado y cambios de auth.
- Hallazgo adicional: Better Auth consume rate_limit en D1 ANTES de captcha (`dist/api/index.mjs:175`, `rate-limiter/index.mjs:94-107`). U-9 autoriza solo audit_log; se informó a t4r para ampliar esa excepción sin tocar auth. Bloqueo Q-3 pendiente, independiente del resto del plan.
- Diseño backup usa environment GitHub separado `backup`, restringido a main y con token propio, para evitar aprobación semanal de production sin aflojar la protección de deploy.

## Unidad 4 — cierre (01:18 CST)
- Q-3 resuelta por mensaje de t4r y spec `47cc090`: U-9 incluye el contador habitual de rate_limit; un solo intento y se acepta 400 MISSING_RESPONSE o 429. No se cambia auth. Environment backup separado aprobado por coordinador.
- Plan completo: fuentes archivo:línea/URLs oficiales, pruebas por cada CA, decisiones y alternativas, riesgos, archivos, nueve tareas y entradas externas separadas.
- No se llamó API de cuenta, login, creación de recursos, GitHub remoto, deploy real ni comandos con secretos. Sin subagentes. Solo se editaron los dos archivos del alcance.
- Build final ignorado queda seleccionado para production por la comprobación; cualquier deploy futuro debe reconstruir con CLOUDFLARE_ENV de su destino. Logs de comprobación sin secretos en /tmp/fo-002-plan-*.log; dry-run en /tmp/fo-002-plan-*.
