# Encargo T29 — ampliación de alcance (respuesta al bloqueo de 23:04)

- Feature: 004-frontend-mvp
- ID: T29 (S-01 Landing) · Rol: implementer
- Commit base: `06fb76a` (sin cambios)
- Rama: `feat/004-t29-home`
- Worktree (cwd): `/home/dragodeidad/Documents/fuerza-obradorista.worktrees/004-T29`
- Encargo principal: `specs/004-frontend-mvp/dispatch/T29-implementer.md` (sigue vigente en todo lo demás)
- Coordinador: terminal `t6g`

## Decisión del coordinador

Bloqueo verificado: `apps/web/src/lib/content/article-view.svelte` exige un `PublicPost | PostDetail`
y siempre pinta `h1`, categoría y fecha; no sirve para `aboutContentHtml` (T29) ni para
`contentHtml` del aviso de privacidad (T34). Se amplía el alcance de T29 para extraer el cuerpo
de lectura a un componente compartido. T34 pasa a depender de T29.

## Alcance añadido (solo estos archivos)

- `apps/web/src/lib/content/content-body.svelte` (nuevo)
- `apps/web/src/lib/content/article-view.svelte` (solo para usar `content-body`)

## Contrato

- `content-body.svelte`: props `{ html: string; class?: string }`. Contiene exactamente lo que hoy
  es el `<div class="reading …" use:embedFacade>{@html …}</div>` de `article-view` con su `{#key}`,
  las clases tipográficas actuales y **todo** el bloque `<style>` de `.reading`. `class` se añade
  a las clases del `div` (p. ej. `mt-xl` lo pasa `article-view`, no va fijo dentro).
  Mantén el comentario `eslint-disable-next-line svelte/no-at-html-tags` con su motivo.
- `article-view.svelte` usa `<ContentBody html={post.contentHtml} class="mt-xl" />`. El HTML
  resultante y el aspecto **no cambian** (mismas clases y estilos).
- Sin cambiar `embed-facade.ts`, los demos de `/dev/ui` ni `/dev/contenido`.

## Orden y commits

1. Primer commit, solo de esos dos archivos:
   `refactor(contenido): extraer el cuerpo de lectura de article-view`.
   Verifica antes del commit: `pnpm --filter @fo/web check && pnpm --filter @fo/web lint &&
   FO_TASK=T29 pnpm --filter @fo/web test:e2e t07- --workers=2` (todas verdes, igual que antes).
2. Después sigue T29 según el encargo principal: «Quiénes somos» con `content-body`
   (`aboutContentHtml`) más su imagen si existe; sin `h1` adicional (un solo `display`).

## Reglas

Las del encargo principal. Trabaja por bloques con commit y no pares entre ellos; avisa solo al
final: `hc send t6g "T29 implementer <hecho|bloqueado>: specs/004-frontend-mvp/checkpoints/T29.md"`.

## Ampliación 2 — 23:50 (respuesta al bloqueo de pruebas con JSON-LD)

Bloqueo verificado: `apps/web/e2e/t03-csp.e2e.ts:61` y `apps/web/e2e/t06-public.e2e.ts:18` cuentan
`page.locator('script')` = 0 en `/`, y CA-50 exige JSON-LD (`script type="application/ld+json"`, no ejecutable).

- Alcance añadido: **solo esas dos aserciones**. Cámbialas a
  `page.locator('script:not([type="application/ld+json"])')` con `.count()` = 0 (la intención sigue siendo
  «0 KB de JavaScript ejecutable»). Nada más de esos archivos.
- Commit propio: `test(web): excluir JSON-LD del recuento de scripts públicos`.
- Después repite la suite completa (`FO_TASK=T29 … --workers=2`) y el resto de verificaciones finales.
