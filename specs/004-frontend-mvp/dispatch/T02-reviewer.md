# Encargo T02 — reviewer

- Feature: 004-frontend-mvp
- ID: T02 (Herramientas de prueba, datos de demostración y contexto de skills)
- Rol: reviewer (proceso distinto del implementer, ya detenido)
- Instrucciones del rol: `.agents/skills/sdd/references/reviewer.md`
- Commit base: `9993f925b0247554dfea5ea67b01d5253038a79e`
- Rama: `feat/004-t02-tooling`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T02`
- Documentos (solo lectura): `spec.md` (CA-28, S-30, S-36, S-50), `plan.md` (§Datos locales por worktree, §Puertos, §Pruebas y herramientas), tarjeta T02 de `tasks.md`, `docs/constitution.md`, `apps/web/AGENTS.md`, `docs/frontend/skills.md`, y el encargo del implementer `/home/dragodeidad/Documents/fuerza-obradorista/specs/004-frontend-mvp/dispatch/T02-implementer.md`
- Alcance de edición: solo `specs/004-frontend-mvp/checkpoints/T02-review.md`, sin commits. Puerto 5202/5402 (ciérralos).

## Qué revisar
`git diff 9993f92..HEAD`: contrato del plan, seguridad (secretos en salida o en Git, semilla solo local, `.dev.vars` y `demo-accounts.json` 0600 e ignorados), idempotencia **también tras una interrupción a media semilla**, uso de la API real, scripts en cualquier worktree y en `T00`, `bundle-budget.mjs` (¿puede dar 0 falso con `csr = false`, ignorar preloads o `csr` exportado desde `+page.server`/`+layout.server`, o reprobar por texto que contenga «zod»?), `lighthouse.mjs`, fixtures (IP por worker en contextos creados a mano, CSP, doble de Turnstile con las llamadas reales del widget), `lib/format` (límites de día en Ciudad de México, fechas inválidas, rangos) y `lib/media`. `PRODUCT.md` contra `docs/frontend/skills.md`. Tarea sin UI: no se corren Taste, Impeccable ni Emil.

## Ya confirmado por el coordinador (no lo repitas)
1. Lighthouse/preview sirven en 5400+NN, pero `MEDIA_BASE_URL` apunta a 5200+NN: las imágenes fallan.
2. El proyecto `shots` corre dentro de `test:e2e` y reescribe la evidencia (toda, en la corrida integrada sin filtro).
3. Capturas con calidad 75 (S-50: 70) y sin utilidad compartida; `--check` no valida ≤ 300 KB.
4. Semilla poco realista: notas de un párrafo idéntico, mismo `publishedAt` y mismo `eventDate`, título de 300 caracteres solo en borrador.
5. Contextos creados con `browser.newContext` sin IP propia; la IP por worker se repite entre corridas.

El coordinador ya corrió verde desde `dev-env.sh T02 --reset` (dos veces, mismos conteos), Vitest, `test:e2e t02`, capturas, lint y typecheck: no repitas toda la suite. Sé breve y concreto: la cuota semanal es escasa.

## Salida
`specs/004-frontend-mvp/checkpoints/T02-review.md` (formato de la referencia del rol): hallazgos con archivo:línea, cómo reproducirlos, **bloqueante** o **sugerencia**, y veredicto. Al terminar: `hc send t6g "T02 reviewer hecho: specs/004-frontend-mvp/checkpoints/T02-review.md"`. Sin subagentes, sin push, sin cambiar permisos.
