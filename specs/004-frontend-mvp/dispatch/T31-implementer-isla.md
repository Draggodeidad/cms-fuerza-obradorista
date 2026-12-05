# Encargo T31 — S-03 sin hidratación con script de mejora (ADR-0037)

- Feature: 004-frontend-mvp · ID: T31 · Rol: implementer
- Rama: `feat/004-t31-public-post`
- HEAD esperado: `685eb4d`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T31`
- Encargos vigentes: los anteriores de T31 (contenido, estados, evidencia, skills)
- Decisión: `docs/adr/0037-detalle-de-nota-sin-hidratacion.md` (léela en la rama de integración: `git show feat/004-frontend-mvp:docs/adr/0037-detalle-de-nota-sin-hidratacion.md`)
- Coordinador: terminal `t6g`

## Por qué
Tu bloqueo era correcto. El coordinador midió: con hidratación completa S-03 da LCP simulado
2860 ms; con `csr = false`, 1885 ms. El usuario decidió (ADR-0037) servir S-03 sin hidratar y
mover compartir y las fachadas a un módulo de mejora propio.

## Alcance añadido
- `apps/web/src/lib/enhance/**` (nuevo: el módulo de mejora y sus pruebas Vitest)
- `apps/web/scripts/budget-utils.mjs` **solo** si el verificador no cuenta el módulo; sin relajar reglas.
- Sigues con `routes/(public)/notas/[slug]/**`, `components/public/post/**`, `ui-text/public-post.ts`, `article-view.svelte`, `e2e/t31-*`, `shots/t31*` y la evidencia.
- **Prohibido:** `content-body.svelte`, `embed-facade.ts` (se reutiliza tal cual), `vite.config.ts`, CSP, `package.json`.

## Contrato
1. `notas/[slug]/+page.ts`: `csr = false`. El HTML no debe cargar `_app/immutable/entry/start` ni nodos de SvelteKit.
2. Módulo `$lib/enhance/post.ts` (o nombre equivalente): al cargarse, aplica `embedFacade` a cada
   `.reading` del documento y mejora el bloque de compartir (copiar con `navigator.clipboard` y
   aviso en una región `aria-live`; botón de `navigator.share` solo si existe). Importa solo
   `embed-facade.ts` y textos de `@fo/shared/ui-text/*` (nada de Zod ni de `svelte`).
3. Cárgalo desde la página con `<script type="module" src={url}>` en `<svelte:head>`, con una URL
   que Vite **compile y empaquete** (p. ej. `import url from '$lib/enhance/post.ts?worker&url'`,
   que emite un módulo ES empaquetado). Comprueba en `build` que el archivo servido es JS
   compilado (sin TypeScript ni imports sin resolver) y que funciona en `dev`. Si Vite no ofrece
   una forma limpia sin tocar `vite.config.ts`, **bloqueo** con lo que probaste.
4. `share.svelte`: marcado estático. Enlaces de WhatsApp, Facebook y X siempre; los botones de
   copiar y compartir salen con `hidden` y el módulo los muestra. Mismos textos y estilos.
5. Sin JS: página completa (enlaces de compartir; fachadas con solo el enlace, CA-34).
6. `node scripts/frontend/bundle-budget.mjs`: S-03 cuenta el módulo (anota los bytes; esperado
   pocos KB) y sigue fallando si se cuela una dependencia prohibida (pruébalo una vez, temporal).
7. E2E `t31-`: con JS, copiar (permiso de portapapeles en el contexto), `navigator.share`
   simulado, clic en una fachada que crea el `iframe`, sin violaciones de CSP
   (`captureCspViolations`); con `javaScriptEnabled: false`, enlaces visibles y botones ocultos.
   Ajusta tus pruebas `@inp` de compartir si dependían de la hidratación. `t07-` en verde.
8. Lighthouse una sola vez al final: `scripts/frontend/lighthouse.sh T31 /notas/<slug>`
   (LCP < 2500 ms, las cuatro ≥ 90). Capturas de compartir y copiado regeneradas si cambian.

**Ritmo de cuota (Codex al 20 %):** sin suite completa, salidas filtradas, sin avisos intermedios.
`pnpm lint && pnpm typecheck && scripts/sdd/check.sh` una vez al final. Commits acotados, sin
`Co-authored-by`; checkpoint con `## Skills`; árbol limpio;
`hc send t6g "T31 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T31.md"`.
