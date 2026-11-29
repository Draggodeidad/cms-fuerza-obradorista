# Encargo T04 — implementer (cambios R1)

- Feature: 002-despliegue-cloudflare
- ID: T04
- Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`
- Commit base: `f197aaccae43920640b7d172157e0363405b4553`
- Rama: `feat/002-t04-deploy-smoke`
- Punta al encargar: e003c39
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/002-T04`
- Documentos (solo lectura): el encargo original `/home/dragodeidad/Documents/fuerza-obradorista/specs/002-despliegue-cloudflare/dispatch/T04-implementer.md`, tu checkpoint `specs/002-despliegue-cloudflare/checkpoints/T04.md` y la revisión `specs/002-despliegue-cloudflare/checkpoints/T04-review.md` (sin commit: **no** la edites ni la incluyas en un commit)
- Alcance de edición (únicos archivos permitidos):
  - `scripts/deploy-smoke.mjs`
  - `scripts/deploy-smoke.test.mjs`
  - `specs/002-despliegue-cloudflare/checkpoints/T04.md`
- Pruebas esperadas:
  - `node --test scripts/deploy-smoke.test.mjs` → verde, con los casos nuevos
  - `pnpm lint && pnpm typecheck && pnpm test` → verde
- Checkpoint: `specs/002-despliegue-cloudflare/checkpoints/T04.md` (añade una sección «Cambios R1»)
- Coordinador: terminal `t4r`

## Tarea

Corrige el hallazgo **R1** de la revisión, que el coordinador verificó: `blocksAllRobots` (`scripts/deploy-smoke.mjs:58`) solo examina los grupos `User-agent: *`. Un `robots.txt` con `User-agent: *` / `Disallow: /` y además `User-agent: Googlebot` / `Allow: /` pasa el smoke, aunque Googlebot usaría su grupo y rastrearía el sitio.

Corrección pedida (simple, sin implementar el estándar completo):
- debe existir al menos un grupo que incluya `*`;
- **todos** los grupos, sea cual sea su `User-agent`, deben tener `Disallow: /` y ningún `Allow` con valor no vacío;
- las directivas fuera de grupos (p. ej. `Sitemap:`) siguen ignorándose.

Pruebas nuevas en `deploy-smoke.test.mjs`: grupo específico con `Allow: /` → falla; grupo específico sin `Disallow: /` (p. ej. `Disallow:` vacío) → falla; varios agentes en un grupo que cierra todo → pasa; el `robots.txt` real del repo (`User-agent: *` / `Disallow: /`) → pasa.

No cambies nada más del script. Un commit `fix(deploy): …` en Conventional Commits en español, con la identidad del usuario, sin `Co-authored-by` y sin push.

## Reglas
- Sigue `AGENTS.md` y la referencia de tu rol.
- Checkpoint al iniciar, tras cada unidad, prueba o bloqueo.
- Sin subagentes, sin push, sin editar fuera del alcance.
- Al terminar o bloquearte: `hc send t4r "T04 implementer <estado> (R1): specs/002-despliegue-cloudflare/checkpoints/T04.md"`.
