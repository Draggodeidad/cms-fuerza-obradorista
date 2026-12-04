# Encargo T33 — cambios (carrera de `jitless`, antes de la revisión)

- Feature: 004-frontend-mvp · ID: T33 · Rol: implementer
- Rama: `feat/004-t33-lightbox`
- HEAD revisado: `1cc2a41`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T33`
- Coordinador: terminal `t6g`

## Hallazgo verificado por el coordinador

`FO_TASK=T33 pnpm --filter @fo/web test:e2e t05- --workers=3 --repeat-each=2` en tu worktree:
79 pasaron, 1 falló (`t05-shell.e2e.ts:8` «editor 1280 @axe @csp», móvil: `script-src`). En la
integración sin T33, `t05-` pasó entero. Es tu `0388860`: antes `hooks.client.ts` configuraba
`jitless` antes de cargar cualquier ruta; ahora lo hace `routes/admin/+layout.ts`, y SvelteKit
importa en paralelo los módulos de los nodos de la ruta, así que un `load` o un módulo hijo puede
validar con Zod (JIT con `new Function`) antes de que se evalúe ese layout. Carrera → violación
intermitente de la CSP.

## Corrección pedida (alcance: los mismos archivos de la segunda ampliación)

1. `hooks.client.ts` vuelve, **sin importación estática de Zod**, con el hook de cliente
   `export const init: ClientInit = async () => { … }` (SvelteKit 3: corre antes de que arranque
   el router). Si `location.pathname` es `/admin` o empieza por `/admin/`, o es `/dev/ui` o
   empieza por `/dev/ui/`, hace `await import('$lib/zod-jitless')`. Así la configuración queda
   aplicada antes de cualquier `load` del panel, y el JS público no importa Zod de forma estática.
2. Conserva el `import '$lib/zod-jitless'` en `routes/admin/+layout.ts` y `routes/dev/ui/+layout.ts`
   (cubre la navegación en cliente desde una página pública con CSR hacia el panel). Comenta en
   `zod-jitless.ts` por qué hay dos puntos de carga.
3. Commit `fix(web): …` propio.

## Verificación (filtra las salidas)

- `FO_TASK=T33 pnpm --filter @fo/web test:e2e t05- --workers=3 --repeat-each=4`: **0 fallos** (anota el total).
- `FO_TASK=T33 pnpm --filter @fo/web test:e2e t03- t15- t17- t33- --workers=2`: verde.
- `node scripts/frontend/bundle-budget.mjs` sin otros builds: S-05 ≤ 61 440 B y sin Zod; rutas públicas con 0 B siguen en 0. Anota el tamaño (el margen era de 11 B).
- `pnpm lint && pnpm typecheck`.
- Sin suite completa. Añade una sección al checkpoint y avisa: `hc send t6g "T33 implementer hecho: specs/004-frontend-mvp/checkpoints/T33.md"`.

## Aclaración (respuesta al bloqueo de 13:03)

El alcance de este encargo **suma** los archivos de la segunda ampliación a tu alcance original;
no lo sustituye. Para recuperar los 68 B (S-05 61 508 > 61 440) puedes editar tu propio código:
`apps/web/src/lib/components/public/lightbox/**`, `apps/web/src/routes/(public)/galeria/[slug]/**`
y `packages/shared/src/ui-text/public-album.ts`. No relajes CA-49 ni el verificador, no quites
gestos, foco, teclado, precarga ni `prefers-reduced-motion`, y no muevas código a componentes de
otras tareas. Deja un margen razonable (objetivo: ≥ 300 B bajo el límite) para que la próxima
tarea no vuelva a chocar. Luego repite `t33-`, `t05-` (×2 basta), el presupuesto, `pnpm lint &&
pnpm typecheck`, y si cambia algo visible del visor, regenera y mira sus capturas.
