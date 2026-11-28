# Fuerza Obradorista — Portal web institucional

Portal oficial con sitio público de noticias y panel de administración (CMS),
sobre SvelteKit + Hono en Cloudflare Workers, D1 y R2.

- Planeación completa: [`PROYECTO.md`](./PROYECTO.md)
- Esquema de base de datos de referencia: [`database.sql`](./database.sql)
- Principios del proyecto: [`docs/constitution.md`](./docs/constitution.md)

Estado: planeación aprobada; el código empieza en la Fase 0 (`PROYECTO.md` §20).

## Desarrollo con SDD

El trabajo se hace con Specification-Driven Development: cada feature pasa por
spec → plan → tasks → implementación → revisión → validación integrada, en
`specs/NNN-slug/`. Procedimiento: [`docs/sdd-workflow.md`](./docs/sdd-workflow.md).

Claude Code coordina; Codex CLI planea, implementa y revisa en terminales de Herdr (`hc`).

```sh
# Requisitos: claude, codex (con sesión iniciada), hc + herdr-app, git
claude --agent coordinator          # dentro de una terminal de Herdr
> /feature Fase 0: monorepo pnpm y hola mundo en Workers   # abrir una feature
> /sdd-implement 001-fase-0                                # siguiente tarea lista
> /sdd-resume 001-fase-0                                   # retomar tras una interrupción
```

Utilidades: `scripts/sdd/status.sh` (estado de ramas, worktrees, checkpoints y
terminales), `scripts/sdd/check.sh` (valida la estructura SDD).
