# Encargo T58 — implementer

- Feature: 004-frontend-mvp · ID: T58 · Rol: implementer
- Instrucciones del rol: `.agents/skills/sdd/references/implementer.md`, `apps/web/AGENTS.md`
- Commit base: `6a6c097` · Rama: `feat/004-t58-upload-request-id`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T58`
- Documentos: tarjeta (abajo), `apps/web/src/lib/api-client/index.ts` (cómo construye `{ kind: 'unexpected', requestId }`), `specs/004-frontend-mvp/checkpoints/T23.md` (líneas 100–125, origen), `spec.md` CA-23.
- Alcance de edición: el de la tarjeta. Nada más.
- **Ritmo de cuota:** tarea S; sin suite completa; salidas filtradas; sin avisos intermedios. No leas `DESIGN.md` ni skills de diseño.
- Checkpoint: `specs/004-frontend-mvp/checkpoints/T58.md` · Coordinador: terminal `t6g`

## Tarjeta (copia literal de tasks.md)

### T58 — `fix` serial: `x-request-id` en errores por foto del uploader
- **Objetivo:** que un error 5xx al subir una foto muestre el ID de petición, como `api-client` (`kind: 'unexpected'`, `requestId`), en vez de descartarlo.
- **Origen:** T23 (2026-12-03): `uploader.svelte` solo copia `x-retry-after` de la respuesta XHR y `onfailure` entrega `ApiFailure` sin ID; propuesta aplazada «al cierre».
- **Rama:** `feat/004-t58-upload-request-id` · **Tamaño:** S · **Puerto:** 5258
- **Depende de:** T10, T23
- **Criterios:** CA-23
- **Alcance:** `apps/web/src/lib/components/admin/media/uploader.svelte`, su prueba unitaria o `apps/web/e2e/t58-*.e2e.ts`, `specs/004-frontend-mvp/checkpoints/T58.md`. Los consumidores (`medios`, `galeria/[id]`) no se tocan: si no muestran el ID ya presente en `ApiFailure`, bloqueo.
- **Entregable:** el uploader construye el `ApiFailure` de un 5xx con `requestId` leído de `x-request-id`; el texto visible usa el formato de error genérico existente (`@fo/shared/ui-text`).
- **Skills:** no aplica.
- **Verificación:** prueba con un 5xx simulado con `x-request-id`; `t10-`, `t23-` en verde; `pnpm lint && pnpm typecheck`.
- Reutiliza el tipo y, si existe, la función de `api-client` que interpreta la respuesta; no dupliques el mapeo de errores.
- Commits locales acotados, sin push y sin `Co-authored-by`. Árbol limpio.
- Al terminar o bloquearte: `hc send t6g "T58 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T58.md"`.
