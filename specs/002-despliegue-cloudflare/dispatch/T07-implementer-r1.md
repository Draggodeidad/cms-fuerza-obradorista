# Encargo T07 — implementer (cambios R1)

- Feature: 002-despliegue-cloudflare
- ID: T07
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `49780cb827a8558fe76f2aedaab3d8ee1cdb327d`
- Rama: `feat/002-t07-guias`
- Punta al encargar: 87a1869
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T07`
- Documentos (solo lectura): el encargo original `/home/dragodeidad/Documents/fuerza-obradorista/specs/002-despliegue-cloudflare/dispatch/T07-implementer.md`, tu checkpoint y la revisión `specs/002-despliegue-cloudflare/checkpoints/T07-review.md` (sin commit: **no** la edites ni la incluyas en un commit)
- Alcance de edición (únicos archivos permitidos):
  - `docs/operacion/preparacion.md`
  - `docs/operacion/restauracion.md`
  - `specs/002-despliegue-cloudflare/checkpoints/T07.md`
- Pruebas esperadas:
  - `pnpm lint` → verde
  - Cada comando nuevo o cambiado, contrastado con `--help` y con el código de `apps/web/node_modules/wrangler/wrangler-dist/cli.js` (anota la línea en el checkpoint)
- Checkpoint: `specs/002-despliegue-cloudflare/checkpoints/T07.md` (añade una sección «Cambios R1» y completa la tabla de pruebas, que quedó «En curso»)
- Coordinador: terminal `t4r`

## Tarea

Corrige los cuatro hallazgos de la revisión. El coordinador los verificó en Wrangler 4.169.0:

1. **`restauracion.md:37`:** `d1 migrations list --remote` rechaza una D1 que no está en la config (`cli.js:121584`), y la D1 de restauración se crea con `--no-update-config`. `d1 execute --remote` sí la busca por nombre en la API. Sustituye esa comprobación por una consulta SQL de solo lectura con `d1 execute <nombre> --remote --command "SELECT …"` (p. ej. sobre `d1_migrations` y conteos de tablas base, sin imprimir datos personales). Si prefieres `migrations list`, usa una config temporal fuera del repo con nombre, ID y `migrations_dir` real. Elige una opción y explícala.
2. **`restauracion.md:15` y `:21`:** `time-travel restore` imprime el bookmark para deshacer (`result.previous_bookmark`, `cli.js:121810`). La guía debe indicar que se copie **ese** valor devuelto y que se use para deshacer. B0 se conserva como evidencia aparte. Ajusta también el paso 3 del ensayo.
3. **`preparacion.md:18`:** antes de T10, `DB --env staging` apunta al ID de relleno (`wrangler.jsonc:45`), así que `d1 info DB --env staging` no consulta la D1 real. Usa el **nombre** de la D1 sin `--env` (comprueba en `cli.js` que `d1 info` lo resuelve por API) y explica que el binding sirve solo cuando T10 haya puesto el ID real. Revisa si hay otros comandos con binding y `--env` que tengan el mismo problema antes de T10/T09 (p. ej. en `restauracion.md`, `time-travel … DB --env staging`) y añade la misma advertencia.
4. **`restauracion.md:31`:** el descifrado debe correr en un bloque con directorio privado (`mktemp -d`, `umask 077`) y `trap` de limpieza en EXIT/INT/TERM que borre el SQL en claro, como pide el plan §8. Que el bloque se pueda copiar tal cual, con marcadores para las rutas.

No cambies nada más. Un commit `docs(operacion): …` en Conventional Commits en español, con la identidad del usuario, sin `Co-authored-by` y sin push.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin editar fuera del alcance.
- Al terminar o bloquearte: `hc send t4r "T07 implementer <estado> (R1): specs/002-despliegue-cloudflare/checkpoints/T07.md"`.
