# 001 — Checkpoint del coordinador

## Estado actual
- Actualizado: 2026-11-26 23:45 CST (America/Mexico_City)
- Fase: tasks (comprometido) → siguiente: implementación de T00
- Rama de integración: `feat/001-api-mvp` (desde `chore/sdd-bootstrap` @ `83c789e`, S-1) · Commit base de la feature: `2bd6bf8` · Último commit: ver `git log -1`
- Coordinador: terminal `t1y` · sesión Claude: desconocida
- Despachos abiertos: ninguno
- Codex: disponible (sin lectura de cuota todavía; anotarla al recibir el primer resultado)
- Bloqueo: ninguno
- **Siguiente acción:** `scripts/sdd/new-worktree.sh 001-api-mvp T00 foundation`, verificar rama/base/status, escribir `specs/001-api-mvp/dispatch/T00-implementer.md` desde la tarjeta T00 de `tasks.md`, registrar el despacho aquí y lanzar `scripts/sdd/dispatch.sh f001-t00-impl <wt> <encargo>`.

## Registro (más reciente arriba)

### 2026-11-26 23:45 CST (America/Mexico_City) — supuestos confirmados
- Tarea/rol: coordinador. El usuario confirmó ADR-0015, 0017, 0019, 0022 y 0025 → `aceptada` (solo cambian Estado y Decidida por, ADR-0001).
- Evidencia: índice `docs/adr/README.md` actualizado; `PROYECTO.md` §10.1 (endpoints de usuarios, bloqueo de `/api/auth/admin/*`) y §10.2 (excepción de errores de `/api/auth/*`) alineados con ADR-0015 y ADR-0017; spec S-2 y S-9 y plan marcados como confirmados.
- Decisión: siguen como supuesto los detalles S-5, S-6, S-7, S-8, S-10 y S-11 dentro de ADR aceptados (no se confirmaron en este paso). Sin impacto en tareas: ninguna despachada.

### 2026-11-26 23:31 CST (America/Mexico_City) — ADR del proyecto
- Tarea/rol: coordinador, a petición del usuario ("genera todos los ADR para este proyecto").
- Evidencia: `docs/adr/` con ADR-0001…0031, `README.md` (índice, trazabilidad con `PROYECTO.md` §17 y con S-1…S-12) y `_plantilla.md`. Enlaces y referencias cruzadas verificados (sin rotos).
- Decisión: los ADR pasan a ser del coordinador; se retiran del alcance de T02 (aún no despachada, sin worktrees). T06 suma la interfaz `ReadCache` (ADR-0009). `AGENTS.md` y la referencia del reviewer incluyen los ADR. Supuestos pendientes de confirmar por el usuario: ADR-0015, 0017, 0019, 0022, 0025 y los detalles S-5, S-6, S-7, S-8, S-10, S-11.

### 2026-11-26 23:17 CST (America/Mexico_City) — spec, plan y tareas
- Tarea/rol: coordinador (sin worker).
- Evidencia: `spec.md` (R-00…R-13, CA-1…CA-18, supuestos S-1…S-12, contrato HTTP y de lectura pública), `plan.md` (diseño, propiedad de archivos, decisiones P-1…P-10) y `tasks.md` (T00–T16, tandas, camino crítico). Estado del repo verificado: sin código de aplicación; `scripts/sdd/check.sh` OK; Node 26.2.0, pnpm 11.4.0, hc 0.1.22, codex-cli 0.169.0; sin wrangler global.
- Commit base: `2bd6bf8` (`docs(001): spec, plan y tareas de la API del MVP`).
- Decisión: el plan lo escribe el coordinador por petición explícita del usuario (backlog completo en una sesión), sin despachar planner; revisado contra la constitución. Ninguna tarea queda bloqueada por decisiones abiertas; el despliegue queda fuera (falta la cuenta de Cloudflare).
