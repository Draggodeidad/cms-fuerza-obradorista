# Encargo T11 — reviewer

- Feature: 002-despliegue-cloudflare
- ID: T11
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `88e12b27951e4e78ded937145e2f77d92d1405ef`
- Rama: `feat/002-t11-dev-noindex`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T11`
- Documentos (solo lectura): `specs/002-despliegue-cloudflare/spec.md` (CA-4, CA-6, CA-14), `plan.md` (§Diseño 3), `tasks.md` (fila T11), el encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/002-despliegue-cloudflare/dispatch/T11-implementer.md` y su checkpoint `specs/002-despliegue-cloudflare/checkpoints/T11.md`
- Alcance de edición (único archivo permitido):
  - `specs/002-despliegue-cloudflare/checkpoints/T11-review.md`
- Pruebas esperadas:
  - `node --import tsx --test scripts/dev-headers.test.mjs` (desde la raíz) → verde; repítela 2 veces y comprueba que no deja procesos Vite vivos
  - `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck` → verde
  - `pnpm build` antes y después del cambio (`git stash` **no**: compara con un build de `88e12b2` en un directorio temporal o con lo que anota el checkpoint): `.svelte-kit/cloudflare/client/_headers` y `worker/wrangler.json` idénticos
- Checkpoint: `specs/002-despliegue-cloudflare/checkpoints/T11-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t4r`

## Tarea

Revisa el diff `88e12b2..HEAD` de `feat/002-t11-dev-noindex` contra la fila T11, CA-4 (local), CA-6 (dev) y CA-14. No edites código ni hagas commits.

Comprueba en particular:
1. Alcance: solo `apps/web/vite.config.ts`, `scripts/dev-headers.test.mjs` y el checkpoint.
2. El plugin solo actúa en `vite dev`/`vite preview` y no cambia el build. ¿Llega `X-Robots-Tag: noindex` a `/robots.txt`, a otros archivos de `static/`, al HTML de SvelteKit (sin duplicarse ni perderse, porque el hook también la pone) y a `/api/*` en dev? ¿Puede la lógica de «añadir si falta» producir un valor raro?
3. La prueba: `process.chdir(webRoot)` sin restaurar. El runner de Node aísla cada archivo en un subproceso, pero ¿es frágil si cambia el modo de aislamiento? ¿Hay alternativa simple (p. ej. restaurar el cwd en `finally`)? ¿Cierra el servidor al fallar? ¿Es fiable en el proceso de `pnpm test:deploy`?
4. Sin secretos ni `.dev.vars`; Conventional Commits en español con la identidad del usuario y sin `Co-authored-by`.

**No** toques la cuenta de Cloudflare. No uses el puerto 5310.

Cada hallazgo lleva severidad (`bloqueante` | `menor` | `nota`), archivo:línea, qué falla, cómo reproducirlo y la corrección sugerida. Veredicto: `aprobado` | `cambios`.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin commits, sin editar fuera del alcance.
- Al terminar: `hc send t4r "T11 reviewer <veredicto>: specs/002-despliegue-cloudflare/checkpoints/T11-review.md"`.
