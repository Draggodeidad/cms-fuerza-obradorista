# Encargo T02 — implementer (cambios 1)

- Feature: 004-frontend-mvp
- ID: T02
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `9993f925b0247554dfea5ea67b01d5253038a79e`
- Rama: `feat/004-t02-tooling`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T02`
- Alcance y prohibiciones: los de `dispatch/T02-implementer.md`. No toques `T02-review.md` (queda sin commit; lo integra el coordinador).
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T02.md`
- Coordinador: terminal `t6g`

Partes de `5b3fabd`. La revisión pide cambios (`specs/004-frontend-mvp/checkpoints/T02-review.md`); el coordinador confirmó los siete hallazgos y agrega cinco. Corrige **todo** esto, sin rehacer lo demás:

## De la revisión
1. **Semilla reanudable:** reconcilia cada fase (fotos, publicar, archivar, slug, embeds, portada), no solo la existencia de la nota o el álbum. Prueba: deja a propósito un álbum sin fotos y sin publicar, y una nota de las archivadas en borrador, y reejecuta sin `--reset`.
2. **2FA interrumpido:** si hay `totpSecret` guardado pero el factor no está activo, se verifica o se vuelve a activar.
3. **`bundle-budget.mjs`:** considera `csr` de `universal` y `server` con la precedencia de Kit, y cuenta también los `<script src>` y `modulepreload` locales de la plantilla y del HTML (p. ej. `app.html`) aunque `csr = false`.
4. **Dependencias prohibidas:** por grafo o manifiesto del build (o los módulos de cada chunk), no por texto del bundle.
5. **Doble de Turnstile:** `ready`, `render`, `getResponse`, `reset`, `remove`, `execute` e `isExpired`; callback asíncrono (después de que `render` devuelva el ID); `reset` vuelve a entregar token.
6. **Lighthouse:** falla con mensaje claro si falta una puntuación o `numericValue` finito.
7. **0600** también en un `demo-accounts.json` que ya existía, y en `e2e/.auth/*.json`.

## Del coordinador
8. **Medios en preview:** el preview y Lighthouse sirven en 5400+NN, pero `MEDIA_BASE_URL` apunta a 5200+NN y las imágenes no cargan. El servidor de preview debe usar sus propias URLs (sin dejar `.dev.vars` alterado para dev ni al fallar). Con eso, revisa si el `origin` especial del `globalSetup` sigue haciendo falta. Compruébalo pidiendo una imagen sembrada por la URL que devuelve la API en preview: 200.
9. **`shots` fuera de `test:e2e`:** hoy `test:e2e` (con o sin filtro) corre los `*.shots.ts` y reescribe evidencia de otras tareas. Solo deben correr con `screenshots.sh`.
10. **Capturas:** utilidad compartida en `apps/web/e2e/fixtures/` para las 35 tareas siguientes (nombre → `<nombre>-{375,1280}.jpg` en `evidence/TNN/`, JPEG calidad 70, fuentes cargadas y sin animaciones); `--check` también falla si una captura pesa más de 300 KB (S-50). Migra `t02.shots.ts` y documéntala en `herramientas.md`.
11. **Semilla realista** (CA-28, plan §Datos locales), todo por la API: fechas de publicación y de evento distintas repartidas en los últimos meses; títulos, extractos y cuerpos variados y verosímiles (varios párrafos, encabezados, listas, citas y alguna imagen en el cuerpo donde el esquema lo permita), sin personas reales; el título de 300 caracteres y la nota sin portada en estado **publicado** si la API lo acepta (si no, anótalo); al menos una nota destacada (`isFeatured`); contenido suficiente en *quiénes somos* y aviso de privacidad; `mapUrl` con valor. Álbumes: el archivado con fotos.
12. **IP por worker:** aplícala también a contextos creados a mano (utilidad o fixture `newContext`) y que no se repita entre corridas seguidas, para no chocar con el límite de 5 por minuto.

## Verificación
Desde `scripts/frontend/dev-env.sh T02 --reset` y una segunda vez sin duplicados: `pnpm --filter @fo/web test && pnpm --filter @fo/web test:e2e t02 && scripts/frontend/screenshots.sh T02 && scripts/frontend/screenshots.sh T02 --check && scripts/frontend/lighthouse.sh T02 && FO_TASK=T02 pnpm --filter @fo/web test:e2e t02 --project=preview && pnpm lint && pnpm typecheck && scripts/sdd/check.sh`. `pnpm test` completo lo corre el coordinador al integrar. `git status --short` sin más que `T02-review.md`; puertos cerrados.

La cuota semanal es escasa: ve directo, haz commit por bloque y actualiza el checkpoint (cabecera al día). Aviso: `hc send t6g "T02 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T02.md"`.
