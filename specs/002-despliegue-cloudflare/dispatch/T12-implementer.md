# Encargo T12 — implementer

- Feature: 002-despliegue-cloudflare
- ID: T12
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `6e507890ce29dea1c728cad6d86e5093c3695584`
- Rama: `feat/002-t12-health-wait`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T12`
- Documentos (solo lectura): `specs/002-despliegue-cloudflare/spec.md` (U-9, CA-6, CA-7, CA-8, CA-13), `plan.md` (§Diseño 5 y 6), `tasks.md` (fila **T12**), la entrada del `checkpoint.md` del coordinador sobre el primer deploy de producción (intento 1 fallido en el smoke), `scripts/deploy-smoke.mjs`, `MEMORY.md`
- Alcance de edición (únicos archivos permitidos):
  - `.github/workflows/ci.yml`
  - `.github/workflows/deploy-production.yml`
  - `specs/002-despliegue-cloudflare/checkpoints/T12.md`
- Criterios de aceptación: CA-7, CA-8 y CA-13 (robustez del primer deploy de un Worker nuevo).
- Pruebas esperadas:
  - `bash scripts/check-workflows.sh` → actionlint sin errores
  - El bloque de espera, extraído a un temporal y ejecutado en local con `DEPLOY_BASE_URL`: contra un servidor local que primero falla y luego responde 200 → espera y sale 0; contra uno que nunca responde 200 → sale 1 al agotar el tope, con un mensaje fijo; contra la URL pública de staging (`https://fuerza-obradorista-staging.worker-menu-max.workers.dev`, solo GET de `/api/health`, permitido) → sale 0 al primer intento. Anota las tres corridas en el checkpoint.
  - `pnpm lint` → verde
- Checkpoint: `specs/002-despliegue-cloudflare/checkpoints/T12.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t4r`

## Tarea

**Problema (verificado por el coordinador):** en el primer deploy de producción, `pnpm deploy:smoke` corrió 0.5 s después de `wrangler deploy` y falló en el paso de salud, porque el hostname `workers.dev` de un Worker recién creado aún no respondía. Segundos después todo respondía bien. El smoke **no** reintenta a propósito (U-9: un solo POST de login por corrida), y así debe seguir.

En los jobs `deploy-staging` (`ci.yml`) y `deploy` (`deploy-production.yml`), añade **entre** «Desplegar Worker» y «Verificar despliegue» un paso «Esperar a que el Worker responda»:
- solo hace `GET $DEPLOY_BASE_URL/api/health` (nunca el POST de login), con `curl --fail --silent --show-error --max-time 5 -o /dev/null` o equivalente, sin seguir redirecciones;
- reintenta cada ~3 s hasta un tope de ~60 s; sale 0 en cuanto recibe 200 y 1 con un mensaje fijo si se agota («El Worker no respondió en /api/health tras 60 s.»);
- `DEPLOY_BASE_URL` llega por `env:` desde `vars.DEPLOY_BASE_URL`, nunca interpolado en `run:`; sin secretos en el paso; sin `set -x`;
- no imprime cuerpos ni headers.

No cambies `scripts/deploy-smoke.mjs` ni ningún otro paso, orden, condición, permiso o concurrencia. Usa el mismo bloque en los dos workflows.

## Instrucciones adicionales del coordinador
- Corre `pnpm install --frozen-lockfile` al empezar. No agregues dependencias.
- **No** toques la cuenta de Cloudflare ni GitHub: nada de `wrangler` remoto, `gh` ni push. Solo el GET público de salud de staging que se indica arriba.
- Checkpoint al iniciar y tras cada prueba, con hora (`scripts/sdd/now.sh`), tu terminal (`echo $HC_TERMINAL_ID`) y la cuota de Codex. Confirma el checkpoint en un commit al terminar.
- Commits `ci(deploy): …` y `docs(sdd): …` en Conventional Commits en español, con la identidad del usuario, **sin push y sin `Co-authored-by`**.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin editar fuera del alcance.
- Al terminar o bloquearte: `hc send t4r "T12 implementer <estado>: specs/002-despliegue-cloudflare/checkpoints/T12.md"`.
