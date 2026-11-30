# Encargo T01 — reviewer

- Feature: 002-despliegue-cloudflare
- ID: T01
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `e46f65b4cfa1b8be9be16c9c3041d599ab10ae16`
- Rama: `feat/002-t01-deploy-config`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T01`
- Documentos (solo lectura): `specs/002-despliegue-cloudflare/spec.md`, `plan.md` (§Diseño 1–2, contrato de pruebas de T01), `tasks.md` (fila T01 y ajuste del coordinador), `docs/constitution.md`, `MEMORY.md` (última sección), el encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/002-despliegue-cloudflare/dispatch/T01-implementer.md` y el checkpoint del implementer `specs/002-despliegue-cloudflare/checkpoints/T01.md`
- Alcance de edición (único archivo permitido):
  - `specs/002-despliegue-cloudflare/checkpoints/T01-review.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → verde
  - `CLOUDFLARE_ENV=staging pnpm build`, luego `DEPLOY_ENV=staging DEPLOY_ALLOW_PLACEHOLDERS=true node scripts/verify-deploy-config.mjs` → advierte "Pendiente", exit 0. Sin `DEPLOY_ALLOW_PLACEHOLDERS` → exit 1. Con `DEPLOY_ENV=production` sobre ese build de staging → exit 1. Termina con `CLOUDFLARE_ENV= pnpm build` para dejar el build local.
  - `pnpm --filter @fo/web exec wrangler deploy --dry-run --env staging --outdir "$(mktemp -d)"` tras el build de staging → 0
- Checkpoint: `specs/002-despliegue-cloudflare/checkpoints/T01-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t4r`

## Tarea

Revisa el diff `e46f65b..HEAD` de `feat/002-t01-deploy-config` contra la fila T01, CA-1 (estructura), CA-2 (scripts), CA-5, CA-14, el plan y la constitución. No edites código ni hagas commits.

Comprueba en particular:
1. Alcance: solo los archivos del encargo y su checkpoint; el lockfile sin cambios.
2. `wrangler.jsonc`:
   - nombres de U-1;
   - bindings y vars completos por entorno;
   - `workers_dev`, `preview_urls` y `run_worker_first` (¿el bloque `assets` por entorno es correcto y necesario?);
   - el bloque local sin cambios de comportamiento, salvo `assets.directory`. ¿Romper `pnpm dev`, `db:migrate:local` o `db:seed-admin` local? Comprueba lo que puedas sin servidor dev (p. ej. `pnpm --filter @fo/web exec wrangler d1 migrations list DB --local`);
   - `compatibility_date` intacta.
3. `test:deploy`:
   - corre bien con cero, una o varias pruebas;
   - propaga los fallos;
   - no recursa;
   - ¿es razonable el `node -e` en línea dentro de `package.json`, o es frágil (comillas, plataforma)? Si lo es, sugiere una alternativa, como nota o menor.
4. `verify-deploy-config.mjs`:
   - no imprime valores ni lee secretos;
   - rechaza un entorno cruzado y los rellenos;
   - el modo de advertencia no oculta errores estructurales;
   - las pruebas cubren los casos del encargo.
5. `.gitignore` con `.dev.vars.*` y la excepción `.dev.vars.example`.
6. Sin secretos en el diff, Conventional Commits en español con la identidad del usuario y sin `Co-authored-by`.

**No** toques la cuenta de Cloudflare: ni `--remote`, ni login, ni deploy real.

Cada hallazgo lleva severidad (`bloqueante` | `menor` | `nota`), archivo:línea, qué falla, cómo reproducirlo y la corrección sugerida. Veredicto: `aprobado` | `cambios`.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin commits, sin editar fuera del alcance.
- Al terminar: `hc send t4r "T01 reviewer <veredicto>: specs/002-despliegue-cloudflare/checkpoints/T01-review.md"`.
