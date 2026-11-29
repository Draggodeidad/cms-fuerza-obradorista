# Encargo T08 — implementer

- Feature: 002-despliegue-cloudflare
- ID: T08
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `1ba722c159bd2fc184a6a015c27f9c51fc2a3540`
- Rama: `feat/002-t08-backup-recipient`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T08`
- Documentos (solo lectura): `specs/002-despliegue-cloudflare/spec.md` (U-3, CA-9), `plan.md` (§Diseño 7), `tasks.md` (fila **T08**), `scripts/backup-d1.sh`, `docs/operacion/respaldos.md`
- Alcance de edición (únicos archivos permitidos):
  - `docs/operacion/backup-recipient.txt` (nuevo)
  - `specs/002-despliegue-cloudflare/checkpoints/T08.md`
- Criterios de aceptación: CA-9 (preparación).
- Pruebas esperadas:
  - Con el recipient real y sin cuenta: `BACKUP_ENVIRONMENT=staging BACKUP_OUTPUT="$(mktemp -d)/x.sql.age"` y un `pnpm` **falso** en `PATH` que escriba un SQL ficticio en `--output` → `bash scripts/backup-d1.sh` sale 0 y deja solo el `.age`. `age` real está instalado en `/usr/bin/age`. Borra los temporales al terminar.
  - El mismo script con un recipient malformado → sale 1 con «Recipient de respaldo ausente o inválido.»
  - `node --test scripts/backup-d1.test.mjs` y `pnpm lint` → verde
- Checkpoint: `specs/002-despliegue-cloudflare/checkpoints/T08.md` (plantilla `specs/_templates/checkpoint-worker.md`)
- Coordinador: terminal `t4r`

## Tarea

Crea `docs/operacion/backup-recipient.txt` con el recipient **público** de `age` que entregó el usuario (E2), con el formato que acepta `scripts/backup-d1.sh`: líneas de comentario con `#` (qué es, que la identidad privada la custodia el usuario fuera del repo y la fecha de `scripts/sdd/now.sh`) y una sola línea con el recipient:

```
age1jfn22pve2mck4crj2uk505kc98e0f6tymyds2l2l2u5rjyn3efzsufflee
```

Copia la línea **exacta**. No generes claves ni pidas la privada. Haz la prueba de cifrado ficticio que se describe arriba, con `age` real y sin red ni cuenta.

## Instrucciones adicionales del coordinador
- No toques la cuenta de Cloudflare ni GitHub. No edites `backup-d1.sh`, ni las guías, ni nada fuera del alcance.
- Checkpoint al iniciar y tras cada prueba, con hora (`scripts/sdd/now.sh`), tu terminal (`echo $HC_TERMINAL_ID`) y la cuota de Codex.
- Un commit `chore(backup): …` en Conventional Commits en español, con la identidad del usuario, **sin push y sin `Co-authored-by`**.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin editar fuera del alcance.
- Al terminar o bloquearte: `hc send t4r "T08 implementer <estado>: specs/002-despliegue-cloudflare/checkpoints/T08.md"`.
