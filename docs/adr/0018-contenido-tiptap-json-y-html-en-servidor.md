# ADR-0018 — Contenido enriquecido: JSON de Tiptap y HTML generado en el servidor

- Estado: aceptada
- Fecha: 2026-11-26
- Decidida por: usuario (`PROYECTO.md` §17 D-4)
- Fuentes: `PROYECTO.md` §5.3, §9.3, §14 (XSS) · constitución III.1

## Contexto

Quien escribe no es técnico y pega texto desde Word o WhatsApp. El sitio
político es blanco de desfiguración: el HTML del cuerpo no puede venir del
navegador.

## Decisión

- Editor **Tiptap** con una lista cerrada de formatos:
  - párrafo, títulos H2 y H3, negrita, cursiva, subrayado y enlace;
  - lista con viñetas, lista numerada, cita y separador;
  - imagen de la biblioteca con pie;
  - publicación insertada de redes (ADR-0020).
  Al pegar se limpia todo lo demás.
- Se guarda `content_json` (fuente editable). El servidor lo **valida con Zod contra la lista cerrada** y genera `content_html` **al guardar**, no en cada visita.
- **El cliente nunca envía HTML.** Los enlaces solo aceptan `https:`, `http:` y `mailto:`. El texto se escapa siempre.
- Contrato del nodo imagen: `{ "type": "image", "attrs": { "mediaId", "caption"? } }`. La imagen se referencia por ID, nunca por URL. Este formato también lo usa la búsqueda de usos de medios (ADR-0022).
- El mismo modelo aplica a "Quiénes somos" y al aviso de privacidad en `site_settings`.
- El esquema y el parser de embeds viven en `@fo/shared` (los usan el editor y el servidor); el render vive en `@fo/server` (ADR-0019).

## Alternativas descartadas

- **Markdown:** menos amigable para un equipo no técnico.
- **Guardar el HTML del cliente y sanearlo:** depende de que el saneador no tenga huecos.
- **Renderizar en cada visita:** CPU por petición sin necesidad.

## Consecuencias

- Agregar un formato exige cambiar el esquema, el render y sus pruebas, y volver a generar el HTML del contenido existente.
- Las páginas públicas solo imprimen el HTML ya generado.

## Verificación

CA-4 de la feature 001 (`<script>`, `javascript:`, nodos desconocidos y atributos extra se rechazan o se escapan).
