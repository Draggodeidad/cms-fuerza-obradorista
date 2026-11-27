# ADR-0019 — Render de HTML escrito a mano sobre la lista cerrada

- Estado: aceptada
- Fecha: 2026-11-26
- Decidida por: usuario (confirmado el 2026-11-26 23:45 CST (America/Mexico_City)); propuesta del coordinador (P-6, feature 001)
- Fuentes: `PROYECTO.md` §5.3, §14 · ADR-0018 · plan 001 P-6

## Contexto

ADR-0018 pide generar el HTML en el servidor a partir del JSON ya validado. El
render corre dentro de un Worker, sin DOM.

## Decisión

- `packages/server/src/content/render.ts` recorre el documento validado y emite el HTML de cada nodo permitido, escapando texto y atributos. No usa `@tiptap/html` ni un DOM simulado.
- Las imágenes se resuelven con un *resolver* inyectado (`resolveMedia`), que da URL, `width`, `height`, `alt` y `srcset` (400w / 1920w).
- Los embeds se emiten como fachada (ADR-0020).
- Un nodo o una marca fuera de la lista nunca llega al render: el esquema lo rechaza antes.

## Alternativas descartadas

- **`@tiptap/html` / `generateHTML`:** necesita DOM (o `happy-dom`) en Workers, y las extensiones pueden emitir atributos que no controlamos.
- **Render con librería + `sanitize-html` después:** doble capa, más dependencias y más CPU.

## Consecuencias

- Cada formato nuevo necesita su función de render y sus pruebas.
- La vista previa del editor y el HTML público deben verse igual; se compara en las pruebas del frontend.

## Cómo revertir

Sustituir `render.ts` por `generateHTML` con las mismas extensiones y conservar las pruebas de CA-4 como red de seguridad.
