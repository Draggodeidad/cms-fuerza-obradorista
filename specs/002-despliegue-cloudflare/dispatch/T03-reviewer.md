# Encargo T03 — reviewer

- Feature: 002-despliegue-cloudflare
- ID: T03
- Rol: reviewer
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `f197aaccae43920640b7d172157e0363405b4553`
- Rama: `feat/002-t03-seed-admin`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T03`
- Documentos (solo lectura): `specs/002-despliegue-cloudflare/spec.md` (CA-3, CA-5, CA-14), `plan.md` (§Diseño 4, Riesgos «Bindings remotos/seed»), `tasks.md` (fila T03), `docs/constitution.md`, `MEMORY.md`, `PROYECTO.md` §14, el encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/002-despliegue-cloudflare/dispatch/T03-implementer.md` y su checkpoint `specs/002-despliegue-cloudflare/checkpoints/T03.md`
- Alcance de edición (único archivo permitido):
  - `specs/002-despliegue-cloudflare/checkpoints/T03-review.md`
- Pruebas esperadas:
  - `pnpm install --frozen-lockfile && pnpm lint && pnpm typecheck && pnpm test && pnpm build` → verde
  - `node --import tsx --test packages/server/scripts/seed-admin.test.ts` (desde la raíz) → verde; repítela 2 veces
  - Local sin destino con datos ficticios (persistencia ignorada del worktree): `pnpm db:migrate:local` y `ADMIN_EMAIL=<ficticio> ADMIN_PASSWORD=<ficticia> pnpm db:seed-admin` → «Admin creado en D1 local…»; segunda corrida → mensaje de existente y exit 1. `DB_SEED_TARGET=` (vacío), `DB_SEED_TARGET=otro` y `pnpm db:seed-admin -- --email x` → rechazo sin eco y exit 1, sin pedir credenciales
  - `DB_SEED_TARGET=staging` **sin** credenciales en un entorno no interactivo (`</dev/null`) → muestra «Destino: staging» y falla antes de abrir ningún proxy remoto. **No** completes nunca una corrida remota con credenciales
- Checkpoint: `specs/002-despliegue-cloudflare/checkpoints/T03-review.md` (plantilla `specs/_templates/checkpoint-worker.md` + secciones *Hallazgos* y *Veredicto*)
- Coordinador: terminal `t4r`

## Tarea

Revisa el diff `f197aac..HEAD` de `feat/002-t03-seed-admin` contra la fila T03, CA-3, CA-5, CA-14, el plan §Diseño 4 y la constitución. No edites código ni hagas commits.

Comprueba en particular:
1. Alcance: solo los cuatro archivos del encargo y su checkpoint; `package.json`, lockfile, esquema, migraciones y auth sin cambios.
2. Destino: default local; rechazo de vacío, desconocidos y de todos los argumentos, sin eco; no se infiere de `CLOUDFLARE_ENV` ni del build (el `environment: ''` del proxy local: ¿es correcto en el Wrangler 4.169.0 instalado?).
3. Local: mismo comportamiento y mensajes que antes del cambio (`git show f197aac:packages/server/scripts/seed-admin.ts`).
4. Remoto (`seed-admin-remote.ts`): `unstable_readConfig` sobre la fuente sin redirección; exactamente un `DB` con ID real y rechazo del relleno **antes** del proxy; config temporal mínima (permisos 0700/0600, sin assets/R2/vars/secretos) y su borrado en `finally` y ante señales; `remote:true` + `remoteBindings:true`; `dispose` siempre.
5. Escritura: `hashPassword` de `better-auth/crypto` (sin `BETTER_AUTH_SECRET`); SELECT previo por email normalizado; **un** `db.batch` con dos INSERT parametrizados y columnas/valores correctos frente a `packages/db/src/schema/auth.ts` (rol, `must_change_password`, `two_factor_enabled`, `email_verified`, timestamps, `account` con `credential`). ¿Es compatible con lo que `createUser` de Better Auth habría creado (p. ej. campos `name`, `banned`, defaults)? Ningún UPDATE/UPSERT.
6. Aislamiento: credenciales solo por IPC; respuesta IPC cerrada; stdout/stderr del hijo descartados; entorno del hijo con lista blanca (¿sobra o falta alguna variable para que Wrangler autentique con `wrangler login`?); el padre no imprime nada que no sea un mensaje fijo.
7. Pruebas: cubren lo pedido en el encargo; el rollback del segundo INSERT es real sobre D1 local migrada; canarios. El **skip** dentro de la suite Vitest de Workers de `packages/server` (porque Vitest también descubre `scripts/*.test.ts`): ¿es robusto o puede ocultar que las pruebas no corran en ningún lado? Sugiere alternativa si la hay dentro del alcance.
8. Sin secretos en el diff; Conventional Commits en español con la identidad del usuario y sin `Co-authored-by`.

**No** toques la cuenta de Cloudflare: ni `--remote`, ni login, ni deploy real, ni una corrida remota del seed. Sin servidores `dev`.

Cada hallazgo lleva severidad (`bloqueante` | `menor` | `nota`), archivo:línea, qué falla, cómo reproducirlo y la corrección sugerida. Veredicto: `aprobado` | `cambios`.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin commits, sin editar fuera del alcance.
- Al terminar: `hc send t4r "T03 reviewer <veredicto>: specs/002-despliegue-cloudflare/checkpoints/T03-review.md"`.
