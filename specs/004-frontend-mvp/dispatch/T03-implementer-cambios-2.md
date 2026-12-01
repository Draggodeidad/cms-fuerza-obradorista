# Encargo T03 — implementer (cambios 2, cierre tras el corte por cuota)

- Feature: 004-frontend-mvp
- ID: T03
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `4a3ee4eda78933b873100acd379d54ca110bf765`
- Rama: `feat/004-t03-session`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T03`
- Alcance: el de `dispatch/T03-implementer-cambios.md`, más `apps/web/src/hooks.client.ts`. No toques `T03-review.md`.
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T03.md` (añade, no reescribas; cabecera al día)
- Coordinador: terminal `t6g`

La sesión anterior se cortó por cuota con trabajo sin commit (hooks, `csp.ts`, `t03.shots.ts`, evidencia y checkpoint). **Primero** lee su checkpoint, `dispatch/T03-implementer-cambios.md` y `git diff`; revísalo y haz commit de lo que esté bien. No repitas lo hecho. Estado medido por el coordinador (11:15 CST): check, lint, Vitest 34, tokens, `test:deploy` 117 y build verdes; E2E completo 46 bien y 2 mal; preview 8 bien y 1 mal. Dos bloques con commit; avisa solo al final.

**Bloque 1 · los dos fallos**
1. **CSP en el build:** `/admin/login` y `/admin` disparan `script-src` `eval`. Es Zod 4, que prueba `new Function('')` al construir un `z.object` en el navegador. Solución: `z.config({ jitless: true })` en `src/hooks.client.ts`, que Kit carga antes que los nodos; **no** relajes la CSP. Comprueba en preview que no queda ninguna violación y que el público sigue sin JavaScript propio.
2. **E2E del 403:** falla con «Execution context was destroyed». Importar el módulo fuente desde la prueba hace que Vite reoptimice dependencias y recargue. Prueba el camino por una acción real de la interfaz (p. ej. una sección de `/dev/ui` que llame a `call(api…)` con `mockApi`), sin `import()` de fuentes en la página. Cubre ahí el 403 de contraseña y el de 2FA, y que navegar dentro del panel no repite la lectura de sesión (cuenta las peticiones de datos).

**Bloque 2 · contrato**
3. `call` devuelve `data: T`, no `T | undefined`: el tipo de un 204 sale del cliente `hc`. Hoy obliga a comprobarlo en cada pantalla.
4. Orden del mapeo: primero la envoltura de la API, luego `{ code, message }`, y solo un 401 **sin** código reconocido es `session-expired`; un 401 `INVALID_EMAIL_OR_PASSWORD` es `auth`. Pruebas.
5. `callAuth` no debe pedir las cabeceras al que llama: captúralas de la respuesta del cliente oficial (`fetchOptions`), de modo que `X-Retry-After` llegue de verdad. Prueba con el cliente real y un 429.
6. Turnstile: caducidad con su propio texto (no «no se pudo cargar»); icono por ruta (`@lucide/svelte/icons/circle-alert`), como el resto; pruebas de doble montaje, desmontaje durante la carga y `reset()` entre operaciones.

Verificación: la de `T03-implementer-cambios.md`, completa y en ese orden (E2E **sin filtro** dos veces seguidas en verde, y preview). Mira las capturas. `## Skills` completo en el último commit. Commits en español sin `Co-authored-by`; árbol limpio salvo `T03-review.md`; puertos 5203/5403 cerrados. «Bloqueado» solo por un archivo fuera de alcance, red o permiso. Aviso: `hc send t6g "T03 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T03.md"`.
