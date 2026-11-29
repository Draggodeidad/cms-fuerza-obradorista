# Encargo T04 — reviewer

- Feature: 002-despliegue-cloudflare
- ID: T04
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `f197aaccae43920640b7d172157e0363405b4553`
- Rama: `feat/002-t04-deploy-smoke`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T04`
- Documentos (solo lectura): `specs/002-despliegue-cloudflare/spec.md` (U-9, CA-6, CA-14), `plan.md` (§Diseño 5), `tasks.md` (fila T04), `docs/constitution.md`, `MEMORY.md`, el encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/002-despliegue-cloudflare/dispatch/T04-implementer.md` y su checkpoint `specs/002-despliegue-cloudflare/checkpoints/T04.md`
- Alcance de edición (único archivo permitido):
  - `specs/002-despliegue-cloudflare/checkpoints/T04-review.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → verde
  - `node --test scripts/deploy-smoke.test.mjs` → verde (repítela 2 veces para buscar inestabilidad por tiempos)
  - `pnpm --filter @fo/server test -- test/deploy/smoke.test.ts` → verde
- Checkpoint: `specs/002-despliegue-cloudflare/checkpoints/T04-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t4r`

## Tarea

Revisa el diff `f197aac..HEAD` de `feat/002-t04-deploy-smoke` contra la fila T04, U-9, CA-6, CA-14, el plan y la constitución. No edites código ni hagas commits.

Comprueba en particular:
1. Alcance: solo los tres archivos del encargo y su checkpoint; `scripts/api-smoke.mjs`, `package.json` y lockfile intactos.
2. `scripts/deploy-smoke.mjs`:
   - validación del origen: userinfo, ruta, query, fragmento, IPv6/localhost, HTTP solo en loopback; ¿hay entradas válidas que rechace o inválidas que acepte? Rechazo de argumentos;
   - exactamente cuatro peticiones en orden, sin reintentos ni redirecciones; timeout que cubre también la lectura del cuerpo;
   - el POST: cuerpo y headers exactos (con `Origin`, sin password/cookie/Authorization/`x-captcha-response`); acepta solo 400 `MISSING_RESPONSE` o 429; sin `Set-Cookie`; noindex en cada paso. ¿Llega de verdad el header `Origin` con `fetch` de Node (undici)?
   - mensajes que no reflejan URL, cuerpos, headers ni errores de red; `exitCode` 1 en cualquier fallo, incluido un JSON inválido;
   - el parser de `robots.txt`: ¿es correcto y no excesivo?
3. `scripts/deploy-smoke.test.mjs`: cubre los casos del encargo; puertos efímeros; limpia servidores y procesos también al fallar; no depende del orden ni de otras pruebas del proceso compartido `node --test`; los tiempos de timeout no lo hacen lento ni inestable.
4. `packages/server/test/deploy/smoke.test.ts`: los snapshots antes/después cubren las tablas de U-9 y el contenido; solo cambia una fila `login_failed` con el correo fijo y `rate_limit`; no exige el noindex de Hono (llega con T02); usa los helpers existentes sin cambiar auth.
5. Sin secretos en el diff; Conventional Commits en español con la identidad del usuario y sin `Co-authored-by`.

**No** toques la cuenta de Cloudflare: ni `--remote`, ni login, ni deploy real. Sin servidores `dev`.

Cada hallazgo lleva severidad (`bloqueante` | `menor` | `nota`), archivo:línea, qué falla, cómo reproducirlo y la corrección sugerida. Veredicto: `aprobado` | `cambios`.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin commits, sin editar fuera del alcance.
- Al terminar: `hc send t4r "T04 reviewer <veredicto>: specs/002-despliegue-cloudflare/checkpoints/T04-review.md"`.
