# Encargo T39 — implementer

- Feature: 004-frontend-mvp
- ID: T39 (`fix` serial: IP del cliente en el `fetch` del servidor)
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `BASE_AL_DESPACHAR`
- Rama: `feat/004-t39-client-ip`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T39`
- Documentos (solo lectura): tarjeta T39 en `specs/004-frontend-mvp/tasks.md`, `apps/web/AGENTS.md`, `docs/adr/0026*.md`, `docs/api/auth.md`, `packages/server/src/auth/better-auth.ts` (configuración del límite y de `ipAddressHeaders`), documentación de SvelteKit sobre `handleFetch`.
- Alcance de edición (únicos archivos permitidos):
  - `apps/web/src/hooks.server.ts` (solo añadir `handleFetch`; no toques `handle`)
  - `apps/web/src/hooks.server.test.ts` (nuevo) o `scripts/dev-headers.test.mjs`
  - `specs/004-frontend-mvp/checkpoints/T39.md`
- Coordinador: terminal `t6g`

## Tarjeta
Copia literal en `tasks.md` (### T39). Resumen del defecto, verificado por el coordinador:
- `readSession(fetch)` en `admin/(session)/+layout.server.ts` y en `admin/login/+page.server.ts` llama a `/api/auth/get-session` con el `fetch` del servidor de SvelteKit.
- Esa petición interna no lleva `cf-connecting-ip`. Better Auth, sin IP, usa un cubo compartido por ruta (`NO_TRUSTED_IP_KEY`: 100 peticiones cada 10 s).
- Con la suite en paralelo, la lectura acaba en 429. El servidor responde «Ocurrió un error» y fallan `t05-shell` (404, migas, gate de `editor-temporal`).

## Instrucciones
1. **Reproduce primero** y anota el resultado en el checkpoint. Por ejemplo:
   - con `scripts/frontend/dev.sh T39`, más de 100 peticiones seguidas a una ruta del panel con la cookie de `e2e/.auth/editor.json`, cada una con un `cf-connecting-ip` distinto;
   - o bien un registro temporal (que no se queda en el commit) de la cabecera que recibe `/api/auth/get-session` desde el SSR.
2. Implementa `handleFetch`. Solo en peticiones al mismo origen (`new URL(request.url).origin === event.url.origin`) con ruta bajo `/api/`, copia `cf-connecting-ip` de `event.request.headers` a la petición interna. Hazlo únicamente si la cabecera existe y la petición no la trae ya. No la inventes ni la tomes de otra cabecera. No cambies la configuración de Better Auth ni `ipAddressHeaders`. Comenta en una línea por qué es seguro: Cloudflare sobrescribe esa cabecera en la petición de entrada.
3. Prueba unitaria de `handleFetch`, en estos casos:
   - copia la cabecera en el mismo origen bajo `/api/`;
   - no la copia a otro origen;
   - no la copia fuera de `/api/`;
   - no sobrescribe una existente;
   - sin cabecera de entrada, no añade nada.
4. Verificación final:
   - `pnpm --filter @fo/web check && pnpm --filter @fo/web lint && pnpm --filter @fo/web test`;
   - `FO_TASK=T39 pnpm --filter @fo/web test:e2e` con los workers por defecto, **dos veces seguidas** en verde, comprobando que `No se pudo leer la sesión` no aparece en la salida;
   - `pnpm build && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`.
   Pega los recuentos en el checkpoint.

## Reglas
- Commits acotados (Conventional Commits en español), sin push y sin `Co-authored-by`. Árbol limpio al terminar.
- «bloqueado» solo si necesitas otro archivo, red o un permiso.
- Al terminar o bloquearte: `hc send t6g "T39 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T39.md"`.
