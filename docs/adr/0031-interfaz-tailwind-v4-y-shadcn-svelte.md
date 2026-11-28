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
