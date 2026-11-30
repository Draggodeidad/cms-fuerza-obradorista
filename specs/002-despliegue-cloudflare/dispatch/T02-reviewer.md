# Encargo T02 — reviewer

- Feature: 002-despliegue-cloudflare
- ID: T02
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `f197aaccae43920640b7d172157e0363405b4553`
- Rama: `feat/002-t02-noindex`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T02`
- Documentos (solo lectura): `specs/002-despliegue-cloudflare/spec.md` (CA-4, CA-14), `plan.md` (§Diseño 3, Riesgos «Noindex»), `tasks.md` (fila T02), `docs/constitution.md`, `MEMORY.md`, el encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/002-despliegue-cloudflare/dispatch/T02-implementer.md` y su checkpoint `specs/002-despliegue-cloudflare/checkpoints/T02.md`
- Alcance de edición (único archivo permitido):
  - `specs/002-despliegue-cloudflare/checkpoints/T02-review.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → verde
  - `pnpm --filter @fo/server test -- test/core/http.test.ts` → verde
  - `CLOUDFLARE_ENV= pnpm build && node --import tsx --test scripts/deploy-http.test.mjs` → verde; repetir la prueba 2 veces seguidas para buscar inestabilidad y comprobar que no deja temporales ni procesos (`ls /tmp` antes/después, `pgrep -fa workerd`)
- Checkpoint: `specs/002-despliegue-cloudflare/checkpoints/T02-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t4r`

## Tarea

Revisa el diff `f197aac..HEAD` de `feat/002-t02-noindex` contra la fila T02, CA-4, CA-14, el plan y la constitución. No edites código ni hagas commits.

Comprueba en particular:
1. Alcance: solo los seis archivos del encargo y su checkpoint; lockfile, `package.json` y `wrangler.jsonc` sin cambios.
2. `hooks.server.ts`: el `try/catch` para headers inmutables. ¿Conserva status, statusText, cuerpo y headers (incluidos varios `Set-Cookie`)? ¿Funciona con redirects, 404/500 de SvelteKit y HEAD? ¿Hay algún caso en que `set` no lance pero la cabecera no llegue? Sin estado de módulo.
3. `security-headers.ts`: noindex después de `await next()`. ¿Llega en 400/401/403/404/500 (incluidos `onError`/`notFound`), en las respuestas de Better Auth y en `/media/*` (200/304/404)? ¿Puede `c.header` lanzar con una respuesta de headers inmutables (p. ej. un `Response` de R2 o de `fetch`)? ¿Cambió la CSP o algún header de `secureHeaders`?
4. `_headers` y `robots.txt`: ubicación correcta para el adapter 9, se copia a la salida y convive con las reglas `_app`; robots con `text/plain` y contenido exacto.
5. `scripts/deploy-http.test.mjs`:
   - no reconstruye, no usa bindings ni auth remotos, no lee `.dev.vars` y sus secretos son ficticios;
   - el uso de APIs inestables de Wrangler (`unstable_startWorker`, `worker.raw.runtimes[].mf`) y la carga del hook con `ts.transpileModule` + `vm`: ¿son razonables o frágiles? Si hay una alternativa soportada en Wrangler 4.169.0, sugiérela como menor o nota;
   - limpieza (temporales, Worker detenido) también al fallar; puertos efímeros; no depende de otras pruebas del mismo proceso `node --test`;
   - cubre lo que pide el encargo (HTML, robots, asset GET/HEAD/304, API 200/404, medios 200/404).
6. Sin secretos en el diff; Conventional Commits en español con la identidad del usuario y sin `Co-authored-by`.

**No** toques la cuenta de Cloudflare: ni `--remote`, ni login, ni deploy real. Sin servidores `dev`.

Cada hallazgo lleva severidad (`bloqueante` | `menor` | `nota`), archivo:línea, qué falla, cómo reproducirlo y la corrección sugerida. Veredicto: `aprobado` | `cambios`.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin commits, sin editar fuera del alcance.
- Al terminar: `hc send t4r "T02 reviewer <veredicto>: specs/002-despliegue-cloudflare/checkpoints/T02-review.md"`.
