# Encargo T06 — implementer (cambios R1)

- Feature: 002-despliegue-cloudflare
- ID: T06
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `88e12b27951e4e78ded937145e2f77d92d1405ef`
- Rama: `feat/002-t06-backup`
- Punta al encargar: 9d055f9
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T06`
- Documentos (solo lectura): el encargo original `/home/dragodeidad/Documents/fuerza-obradorista/specs/002-despliegue-cloudflare/dispatch/T06-implementer.md`, tu checkpoint `specs/002-despliegue-cloudflare/checkpoints/T06.md` y la revisión `specs/002-despliegue-cloudflare/checkpoints/T06-review.md` (sin commit: **no** la edites ni la incluyas en un commit)
- Alcance de edición (únicos archivos permitidos):
  - `.github/workflows/backup-d1.yml`
  - `scripts/backup-d1.test.mjs`
  - `specs/002-despliegue-cloudflare/checkpoints/T06.md`
- Pruebas esperadas:
  - `node --test scripts/backup-d1.test.mjs` → verde, con los casos nuevos
  - `bash scripts/check-workflows.sh` (ahora en tu rama no existe: usa `bash /home/dragodeidad/Documents/fuerza-obradorista/scripts/check-workflows.sh` desde tu worktree) → verde
  - `pnpm lint && pnpm typecheck && pnpm test` → verde
- Checkpoint: `specs/002-despliegue-cloudflare/checkpoints/T06.md` (añade una sección «Cambios R1»)
- Coordinador: terminal `t4r`

## Tarea

Corrige estos dos puntos, verificados por el coordinador:

1. **R1 (de la revisión):** con un `workflow_dispatch` de `production` y `vars.PRODUCTION_READY` distinto de `'true'`, no corre ni `backup` ni `disabled`, y el run sale verde sin hacer nada. Añade un job **sin environment ni secretos** que corra exactamente en ese caso y **falle** con un mensaje claro (p. ej. «Producción no está lista: no se creó ningún respaldo. Configura PRODUCTION_READY=true cuando corresponda.»). El job `backup` conserva su filtro tal como está. El job `disabled` del schedule sigue siendo informativo y en verde. Ningún `inputs.*` en `run:`.
2. **Observación del coordinador:** la prueba estructural del workflow busca `yaml@*` dentro de `node_modules/.pnpm`, una dependencia **transitiva** que puede desaparecer con cualquier cambio del lockfile, y entonces la prueba falla con «parser YAML instalado». Haz que, si no encuentra el parser, la prueba se **omita** con un motivo explícito (`t.skip(...)`) en vez de fallar. Si lo encuentra, añade la comprobación del job nuevo: condición, sin `environment` ni `secrets` y con un paso que termina en `exit 1`.

No cambies `backup-d1.sh`. Un commit `fix(backup): …` en Conventional Commits en español, con la identidad del usuario, sin `Co-authored-by` y sin push.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin editar fuera del alcance.
- Al terminar o bloquearte: `hc send t4r "T06 implementer <estado> (R1): specs/002-despliegue-cloudflare/checkpoints/T06.md"`.
