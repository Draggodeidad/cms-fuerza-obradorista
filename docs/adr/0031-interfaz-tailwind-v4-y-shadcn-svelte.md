# ADR-0031 — Interfaz con Svelte 5, Tailwind CSS v4 y shadcn-svelte con tokens de marca

- Estado: aceptada
- Fecha: 2026-11-26
- Decidida por: usuario (`PROYECTO.md` §6; §17 D-8)
- Fuentes: `PROYECTO.md` §6, §13.3, §15.2, §15.3, §16.1 · constitución I.1, IV.1, IV.5

## Contexto

El partido ya tiene manual de marca, logos y tipografías. El panel debe ser
accesible (WCAG 2.2 AA) y fácil para un equipo no técnico. Las páginas
públicas deben cargar poco JavaScript.

## Decisión

- **Svelte 5 con runes** (`$state`, `$derived`, `$props`); sin la sintaxis antigua.
- **Tailwind CSS v4.** Colores, tipografías y espacios de la marca como tokens en `@theme` y como variables CSS de shadcn-svelte. Ningún color se escribe a mano en los componentes.
- **shadcn-svelte** (sobre Bits UI): el código de los componentes es nuestro y se personaliza con la marca. No se reemplazan por versiones hechas a mano sin una razón.
- **Formularios** con Formsnap y Superforms, que reutilizan los esquemas Zod de `packages/shared`.
- Los activos de marca viven en `docs/brand/`. Si un color de marca no cumple el contraste AA sobre blanco, se define una variante solo para texto.
- Las tipografías se sirven desde el propio sitio en WOFF2, con subconjunto en español y `font-display: swap`.

## Alternativas descartadas

- **Una librería de componentes como dependencia** (Skeleton, Flowbite): menos control sobre la marca y la accesibilidad.
- **Componentes propios desde cero:** el costo de accesibilidad (roles ARIA, foco y teclado) no se justifica.

## Consecuencias

- El frontend depende de los activos de marca pendientes del partido (`PROYECTO.md` §15.3). No bloquea la API.
- La feature 001 crea solo el shell de SvelteKit; Tailwind y shadcn-svelte llegan con el frontend.

## Nota (2026-11-28): spike de compatibilidad (T23, CA-21)

La rama `feat/001-t23-frontend-spike` (sin integrar; se conserva como referencia) comprobó la pila sobre SvelteKit 3.4.1, Svelte 5.59.2 y Vite 8.4.0, sin cambiar esas versiones. Probó Tailwind 4.3.5, bits-ui 2.22.0, sveltekit-superforms 3.1.0, formsnap 2.1.0 y el CLI shadcn-svelte 1.8.2 (estilo `nova`). Resultado: **funciona, con reservas**. `typecheck` y `build` pasan, y la prueba HTTP del formulario `/spike-form`, que usa `createSocialLinkSchema` de `@fo/shared`, pasa 5/5 (SSR, POST sin JS, `enhance` y errores).

Lo que la feature de frontend debe saber:

- **Form ya no está en el registro de shadcn-svelte.** Se genera `field` y los envoltorios de Formsnap se copian de la documentación oficial (`/docs/forms`).
- **Kit 3 retiró el alias `$lib`**, y el código generado lo usa. Hay que declararlo en la configuración de Kit: `alias: { $lib: 'src/lib' }`.
- **Superforms 3 con Zod 4** usa el adaptador `zod4(schema, { config: { io: 'input' } })`. Así un Checkbox sin marcar queda en `false` tras un POST inválido.
- **Dependencias.** `runed@0.35.1`, que bits-ui instala de forma indirecta, exige Kit 2 como dependencia par. Si se fuerza `runed@0.38.0` con `overrides`, el aviso desaparece y todo sigue en verde, pero no se ha probado con todos los componentes de Bits UI. El CLI reintroduce rangos `^` en `package.json`, así que hay que volver a fijar versiones exactas. pnpm 11.4 necesita `--no-optimistic-repeat-install` para aplicar un override nuevo.
- **Sin verificar en navegador:** Tab, espacio en el Checkbox, hidratación y aspecto visual.
