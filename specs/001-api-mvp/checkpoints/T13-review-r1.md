# T13 — Checkpoint de reviewer

- Fecha: 2026-11-28 12:15 CST (America/Mexico_City)
- Feature: 001-api-mvp
- Tarea: T13
- Rol: reviewer
- Estado: hecho
- Rama: `feat/001-t13-social`
- Worktree: `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/001-T13`
- Commit base: `fce9a64479fad56783dbf99f6921f0d56b822c27`
- Último commit revisado: `d2c9577d0f9f37d92f75272092e442c262467993`
- Terminal Herdr: `t3b` · Sesión Codex: `01a2235b-771d-7a51-8b7a-ed1208eef044`

## Avance
- [x] Encargo, AGENTS, referencia reviewer, constitución, flujo, spec, plan y tarjeta T13 leídos; checkpoint inicial escrito antes de revisar.
- [x] ADR aplicables revisados: 0003, 0008, 0014, 0016, 0024, 0025 y 0028.
- [x] Worktree y rama correctos; base ancestro; árbol inicialmente limpio.
- [x] Concord registrado; solapamientos T00/T07 limitados al directorio checkpoints, con archivos distintos y agentes archivados.
- [x] Diff y log revisados: solo seis archivos de implementación/documentación autorizados y checkpoint T13.md. Ambos commits Conventional Commits en español, autor y committer Draggodeidad <antonioimanol7@gmail.com>, sin Co-authored-by.
- [x] Cinco rutas encadenadas con requireRole('admin'); /order antes de /:id; Zod en params, query y JSON aplicables. Matriz de permisos por endpoint: anónimo 401, editor 403, admin 2xx; también admin sin 2FA 403.
- [x] Capas routes → service → repository → db respetadas; sin imports de repositorios ajenos, sin any, sin secretos reales detectados en el diff.
- [x] Enum de 10 plataformas comparado automáticamente con CHECK de database.sql: idéntico.
- [x] CRUD, ocultar/mostrar y reorden verificados con auditoría del actor y metadata; lecturas públicas excluyen ocultas y conservan orden, probado contra D1.
- [x] /order valida conjunto exacto incluyendo ocultas: faltantes, extras y duplicados → 400 sin cambios; lista vacía admitida. Escrituras del orden en un único db.batch, atomicidad comprobada por inspección; no se añadió inyección de fallos ni se probó concurrencia entre peticiones.
- [x] Instalación congelada, suite social, suite servidor completa, lint y typecheck verdes.
- [x] Reproducción adicional con esquemas reales confirmó aceptación indebida de whitespace y credenciales en URL.
- [x] Revisión finalizada; veredicto cambios. Sin cambios de código, commits, push, subagentes ni servidores dev.

## Archivos pendientes (sin commit)
- `specs/001-api-mvp/checkpoints/T13-review.md`: único archivo modificado; permanece sin commit por encargo.

## Pruebas
| Comando | Resultado | Hora |
|---------|-----------|------|
| `pwd; git rev-parse --abbrev-ref HEAD; git status --short` | Worktree y rama correctos; árbol inicialmente limpio | 12:12 CST |
| `pnpm install --frozen-lockfile` | Verde; lockfile sin cambios | 12:12 CST |
| `pnpm --filter @fo/server test -- social` | Verde: 1 archivo, 12 pruebas | 12:13 CST |
| `pnpm --filter @fo/server test` | Verde: 10 archivos, 145 pruebas, incluidas lectura pública y auth | 12:13 CST |
| `pnpm lint && pnpm typecheck` | Verde: ESLint, arquitectura, Prettier, TypeScript; Svelte 0 errores y advertencias | 12:13 CST |
| `pnpm --filter @fo/server exec tsx --eval` con comparación de socialPlatforms y CHECK | Verde: 10 valores idénticos | 12:13 CST |
| `pnpm --filter @fo/server exec tsx --eval` con safeParse de URLs en ambos esquemas | Defecto confirmado: whitespace y credenciales aceptados; http, javascript, URL relativa y HTTPS mayúscula rechazados | 12:13 CST |
| `git merge-base --is-ancestor fce9a64 HEAD; git log fce9a64..HEAD; git diff --check fce9a64..HEAD` | Base correcta, dos commits válidos, diff sin problemas de espacios | 12:13 CST |

## Bloqueo
ninguno; revisión completada con cambios requeridos.

## Hallazgos

### 1. Bloqueante — rechazar espacios y credenciales en URLs

- **Ubicación:** `packages/shared/src/schemas/social.ts:14`–16; falta cobertura de estos casos en `packages/server/test/social/social.test.ts:246`.
- **Qué falla:** ambos esquemas permiten URLs con whitespace y con userinfo, pese al punto 2 del encargo reviewer (400). `z.url()` normaliza espacios de extremos y tabuladores antes de comprobar startsWith; tampoco prohíbe username/password. Un espacio en la ruta y las credenciales permanecen aceptados. Las rutas POST/PATCH usan estos mismos esquemas, sin otra validación URL posterior.
- **Reproducción ejecutada:** importar `createSocialLinkSchema` y `updateSocialLinkSchema` con tsx y aplicar safeParse. Todos estos casos devolvieron `success: true` en creación y edición: `" https://example.com"`, `"https://example.com "`, `"https://example.com/a b"`, hostname con tabulador y `"https://user:pass@example.com"`. Se esperaba rechazo en los dos esquemas; no se escribió código ni se levantó servidor para reproducirlo.

```sh
pnpm --filter @fo/server exec tsx --eval 'import { createSocialLinkSchema, updateSocialLinkSchema } from "@fo/shared/schemas/social"; for (const url of [" https://example.com", "https://example.com ", "https://example.com/a b", "https://user:pass@example.com"]) console.log(JSON.stringify({url, createAccepted:createSocialLinkSchema.safeParse({platform:"website",url}).success, patchAccepted:updateSocialLinkSchema.safeParse({url}).success}));'
```

- **Corrección sugerida:** validar la cadena original antes de que Zod la normalice; rechazar whitespace, exigir prefijo literal `https://` y protocolo HTTPS, y comprobar username/password vacíos al parsear. Añadir pruebas POST y PATCH de estos casos con 400 VALIDATION_ERROR, sin cambios de datos ni filas de auditoría.

## Veredicto
**cambios**. Un hallazgo bloqueante confirmado. Las pruebas existentes pasan, pero no cubren los casos URL que incumplen el encargo.

## Siguiente acción
Coordinador t1y: reproducir el hallazgo 1 y devolver T13 al implementer para corregir la validación URL y ampliar sus pruebas. Después repetir los cinco comandos requeridos y despachar nueva revisión en este mismo worktree. Este reviewer solo ha escrito este checkpoint.
