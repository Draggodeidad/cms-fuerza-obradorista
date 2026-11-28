# Encargo T09 — implementer (cambios tras revisión)

- Feature: 001-api-mvp
- ID: T09
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `7d4604bda9fe00a17197b582ffd539b5c1b4ddf6` (la rama ya tiene `9740868`…`c80a987`)
- Rama: `feat/001-t09-media`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T09`
- Documentos (solo lectura): encargo original `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/dispatch/T09-implementer.md` (alcance con su ampliación y criterios vigentes), revisión `/home/dragodeidad/Documents/fuerza-obradorista/specs/001-api-mvp/checkpoints/T09-review-r1.md`, tu checkpoint `specs/001-api-mvp/checkpoints/T09.md`
- Alcance de edición: el mismo del encargo original (en la práctica `packages/server/src/modules/media/**`, `packages/server/test/media/**`, `docs/api/media.md` y tu checkpoint)
- Pruebas esperadas: `pnpm --filter @fo/server test -- media && pnpm --filter @fo/server test && pnpm lint && pnpm typecheck` → verde
- Checkpoint: `specs/001-api-mvp/checkpoints/T09.md` (añade una sección *Cambios tras revisión*)
- Coordinador: terminal `t1y`

## Tarea

Corrige los hallazgos **confirmados** por el coordinador:

- **H1 (requerido):** `modules/media/images.ts` acepta cabeceras truncadas o disfrazadas (JPEG `FF D8 FF` de 3 bytes, PNG de 24 bytes con IHDR incompleto, WebP de 20 bytes, AVIF solo con `ftyp`, prefijo JPEG + texto SVG), y si el cliente envía `width`/`height` no se exige detectarlos. Regla nueva: para imagen **y** miniatura, las dimensiones se **leen de la cabecera** (PNG IHDR completo; JPEG con un marcador SOFn válido recorriendo segmentos con longitudes coherentes; WebP VP8/VP8L/VP8X con su cabecera completa; AVIF con `ispe` en `meta`/`iprp`, o rechazo si no se encuentra) y deben ser > 0; si no se pueden leer → 415 `UNSUPPORTED_MEDIA_TYPE`. No se confía en `width`/`height` del cliente (ignóralos o exige que coincidan; documenta cuál). Sin decodificar la imagen completa. Regresiones para los cinco casos de la revisión en imagen y miniatura; **retira** la prueba que espera 201 para el JPEG de 3 bytes. Ajusta las fixtures generadas en la prueba para que sean cabeceras mínimas pero completas.
- **H3 (requerido):** `deleteMedia` borra la fila antes que R2; si R2 falla, los objetos quedan públicos y ya no hay forma de reintentar. Borra primero en R2 (idempotente) y después la fila y la bitácora, de modo que un fallo de R2 deje la fila y un nuevo `DELETE` complete la limpieza. Regresión: R2 falla una vez → error, fila presente; reintento → 204, objetos y fila ausentes.
- **H2 (no lo hagas):** el coordinador lo descartó para T09 (la atomicidad mutación + bitácora es transversal; ADR-0024 exige la misma petición, no una transacción, y otros módulos usan el mismo patrón). Queda registrado como decisión pendiente.

## Instrucciones adicionales del coordinador
- `pnpm install --frozen-lockfile` al empezar. No edites `package.json`, lockfile ni nada fuera del alcance.
- Checkpoint al iniciar y tras cada avance verificable (rama, último commit, archivos sin commit, pruebas con hora, bloqueo, siguiente acción).
- Commits locales acotados (`fix(media): …`), identidad del usuario, sin push y sin `Co-authored-by`. Sin servidores dev.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol. Sin subagentes, sin push.
- Al terminar o bloquearte: `hc send t1y "T09 implementer <estado>: specs/001-api-mvp/checkpoints/T09.md"`.
