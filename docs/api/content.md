# Contenido enriquecido

Contrato de CA-4, S-9 y S-10; decisiones [ADR-0018](../adr/0018-contenido-tiptap-json-y-html-en-servidor.md),
[ADR-0019](../adr/0019-render-html-a-mano-sobre-lista-cerrada.md) y
[ADR-0020](../adr/0020-embeds-lista-cerrada-con-fachada.md).
El cliente envía un objeto JSON Tiptap, nunca HTML. El servidor valida el JSON y
genera el HTML al guardar notas, quiénes somos o privacidad.

```ts
import {
  contentDocumentSchema,
  collectMediaIds,
  type ContentDocument,
} from '@fo/shared/content/schema';
import { parseEmbedUrl } from '@fo/shared/content/embeds';
import { renderContent } from '@fo/server/content/render';

const doc = contentDocumentSchema.parse(input);
const mediaIds = collectMediaIds(doc); // únicos, orden de aparición
// El servicio obtiene los medios con getMediaByIds, sin importar otros repositorios.
const media = new Map(
  (await getMediaByIds(mediaIds)).map((item) => [item.id, item]),
);
const contentJson = JSON.stringify(doc);
const contentHtml = await renderContent(doc, {
  resolveMedia: (id) => media.get(id),
});
```

`getMediaByIds` lo proporciona la tarea de medios; el ejemplo muestra la conexión
que utilizarán notas y ajustes. `renderContent(input, options): Promise<string>`
valida también por sí mismo antes de invocar el resolver. `resolveMedia(id)`
devuelve un `MediaItem` de `@fo/shared/dto`, `null` o `undefined`, directamente o
mediante una promesa. Se invoca una vez por ID único; se rechaza el render si
falta un medio, el ID no coincide, las dimensiones no son enteros positivos o
las URLs no son HTTP(S) o rutas absolutas del mismo origen (`/media/...`). El
resolver puede cerrarse sobre el mapa obtenido en una sola consulta. Los errores
del resolver se propagan; nunca se devuelve HTML parcial.

La validación Zod de entrada se convierte en `VALIDATION_ERROR` 400 usando las
convenciones de la API. El servicio que guarda comprueba existencia y requisitos
de publicación (incluido el texto alternativo); este render no decide permisos
ni estados. Puede renderizar `altText` vacío para un borrador.

## Documento de lista cerrada

Todos los objetos son `.strict()`, incluidos `attrs` y marcas. Se rechazan
propiedades adicionales (`html`, `style`, `class`, `src`, `target`, eventos…),
HTML como documento y nodos o marcas desconocidos. Un string de texto puede
contener `<script>`: se conserva como texto en JSON y se escapa al renderizar.

| Nodo                        | Campos permitidos además de `type`             | Hijos                              |
| --------------------------- | ---------------------------------------------- | ---------------------------------- |
| `doc`                       | `content` obligatorio, puede estar vacío       | Bloques                            |
| `paragraph`                 | `content` opcional                             | Texto y `hardBreak`                |
| `heading`                   | `attrs: { level: 2 \| 3 }`, `content` opcional | Texto y `hardBreak`                |
| `text`                      | `text` no vacío, `marks` opcional              | Ninguno                            |
| `hardBreak`                 | Ninguno                                        | Ninguno                            |
| `bulletList`, `orderedList` | `content` no vacío; sin atributo `start`       | `listItem`                         |
| `listItem`                  | `content` no vacío, primer hijo `paragraph`    | Bloques, incluidas listas anidadas |
| `blockquote`                | `content` no vacío                             | Bloques                            |
| `horizontalRule`            | Ninguno                                        | Ninguno                            |
| `image`                     | `attrs: { mediaId, caption? }`                 | Ninguno                            |
| `embed`                     | `attrs: { provider, id, url }`                 | Ninguno                            |

Los bloques son párrafos, títulos, listas, citas, separadores, imágenes y embeds.
No se permite un `doc` anidado ni texto suelto fuera de párrafos/títulos.
Las marcas del texto son `{ "type": "bold" }`, `italic`, `underline` y
`{ "type": "link", "attrs": { "href": "https://..." } }`, sin duplicados.
`href` debe ser una URL absoluta de protocolo `https:`, `http:` o `mailto:`;
se rechazan protocolos ejecutables, rutas relativas, espacios, controles y
barras invertidas. Los enlaces HTTP(S) abren otra pestaña y llevan
`rel="noopener noreferrer nofollow"`; `mailto:` lleva el mismo `rel` sin `target`.

Límites exportados desde `@fo/shared/content/schema`:

| Constante            | Valor                                                                                     |
| -------------------- | ----------------------------------------------------------------------------------------- |
| `MAX_CONTENT_BYTES`  | 1 048 576 bytes de JSON serializado en UTF-8                                              |
| `MAX_CONTENT_DEPTH`  | 32 niveles de contenedores JSON, contando el objeto raíz como 1; arrays y objetos cuentan |
| `MAX_CONTENT_NODES`  | 10 000 objetos con `type`, contando raíz y marcas                                         |
| `MAX_TEXT_LENGTH`    | 100 000 unidades UTF-16 por nodo de texto                                                 |
| `MAX_CAPTION_LENGTH` | 2 000 unidades UTF-16                                                                     |

Además, URLs de enlaces/embeds: máximo 2 048 unidades UTF-16. IDs de embed:
máximo 256. El control previo a Zod limita también los valores recorridos a
100 000, rechaza ciclos y referencias de objeto compartidas (no existen en JSON
recibido por HTTP), y evita desbordar la pila con entradas profundamente anidadas.

## Imágenes y serialización S-9

El ID es UUID v7, igual que el DTO común. La imagen nunca guarda una URL:

```json
{
  "type": "doc",
  "content": [
    {
      "type": "image",
      "attrs": {
        "mediaId": "019ab4d5-1234-7000-8000-000000000001",
        "caption": "Asamblea & comunidad"
      }
    }
  ]
}
```

Guardar **`JSON.stringify(doc)` sin pretty-print** en `content_json` conserva
literalmente `"mediaId":"019ab4d5-1234-7000-8000-000000000001"`. La búsqueda
`LIKE` de usos de T09 depende de esa representación. No renombrar ni mover
`attrs.mediaId`. `collectMediaIds` recorre también listas/citas y no repite IDs.

Con un resolver que devuelve `url=/media/photo.webp`,
`thumbUrl=/media/photo_thumb.webp`, `width=1920`, `height=1080` y
`altText="Personas reunidas"`, se genera:

```html
<figure>
  <img
    src="/media/photo.webp"
    width="1920"
    height="1080"
    alt="Personas reunidas"
    srcset="/media/photo_thumb.webp 400w, /media/photo.webp 1920w"
    loading="lazy"
    decoding="async"
  />
  <figcaption>Asamblea &amp; comunidad</figcaption>
</figure>
```

Dimensiones, texto alternativo y URLs vienen exclusivamente del resolver;
`caption` viene del documento y se escapa. El pie se omite si no hay `caption`.
Las comas en URLs de medios se codifican como `%2C` para conservar los candidatos
de `srcset`. El texto y todos los atributos interpolados escapan `&`, `<`, `>`,
comillas dobles y simples.

## Embeds

`parseEmbedUrl(url)` devuelve `{ provider, id, url }` conservando la URL original.
Solo HTTPS, hosts exactos permitidos, sin credenciales ni puertos no estándar.
La validación no necesita llamadas de red. El nodo exige que el resultado del
parser coincida con `provider` e `id`; no acepta tuplas fabricadas a mano.

| Proveedor de `@fo/shared/enums` | URL de ejemplo                                    | ID            |
| ------------------------------- | ------------------------------------------------- | ------------- |
| `youtube`                       | `https://youtu.be/dQw4w9WgXcQ`                    | `dQw4w9WgXcQ` |
| `x`                             | `https://x.com/usuario/status/123456789`          | `123456789`   |
| `facebook`                      | `https://facebook.com/usuario/posts/123456789`    | `123456789`   |
| `instagram`                     | `https://instagram.com/p/AbCd_123-xy/`            | `AbCd_123-xy` |
| `tiktok`                        | `https://www.tiktok.com/@usuario/video/123456789` | `123456789`   |

YouTube admite `watch?v=`, `shorts/`, `embed/`, `live/` y `youtu.be`, con ID de
11 caracteres. X admite también `twitter.com`; su ruta es `usuario/status/ID`
numérico. Instagram admite `p/`, `reel/` y `tv/`. TikTok exige
`@usuario/video/ID` numérico. Facebook admite exclusivamente `usuario/posts/ID`
(alfanumérico, incluido `pfbid`), `[usuario/]videos/ID` numérico, `reel/ID`
numérico, `watch?v=ID` y `permalink.php?story_fbid=ID`. Se aceptan variantes
`www` y los hosts móviles explícitos del parser, nunca subdominios arbitrarios.
Los parámetros de seguimiento y fragmentos no alteran la extracción del ID.

Se rechazan perfiles, rutas de fotos de Facebook, URLs ajenas, HTML para insertar,
`fb.watch` y `vm.tiktok.com`. El error del parser tiene exactamente el mensaje:

```text
Esta URL no es de una plataforma permitida
```

Entrada:

```json
{
  "type": "doc",
  "content": [
    {
      "type": "embed",
      "attrs": {
        "provider": "youtube",
        "id": "dQw4w9WgXcQ",
        "url": "https://youtu.be/dQw4w9WgXcQ"
      }
    }
  ]
}
```

Salida:

```html
<figure class="embed-facade">
  <img
    src="https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg"
    width="480"
    height="360"
    alt=""
    loading="lazy"
    decoding="async"
  /><a
    href="https://youtu.be/dQw4w9WgXcQ"
    target="_blank"
    rel="noopener noreferrer nofollow"
    >Ver video de YouTube</a
  ><button type="button" data-provider="youtube" data-id="dQw4w9WgXcQ">
    Ver video de YouTube
  </button>
</figure>
```

Las otras plataformas usan la misma fachada sin miniatura. El HTML no incluye
`script`, `iframe` ni manejadores de eventos. El botón nativo tiene nombre
accesible y deja `data-provider`/`data-id` para la interacción futura del frontend;
el enlace original siempre funciona. Solo se solicita la miniatura de YouTube
antes de que el visitante active el contenido real.

## Ejemplo de texto escapado

```json
{
  "type": "doc",
  "content": [
    {
      "type": "heading",
      "attrs": { "level": 2 },
      "content": [{ "type": "text", "text": "La comunidad" }]
    },
    {
      "type": "paragraph",
      "content": [
        {
          "type": "text",
          "text": "<script> & bienvenida",
          "marks": [{ "type": "bold" }]
        }
      ]
    }
  ]
}
```

```html
<h2>La comunidad</h2>
<p><strong>&lt;script&gt; &amp; bienvenida</strong></p>
```

Verificación: `pnpm --filter @fo/shared test && pnpm --filter @fo/server test -- content`.
Las primeras pruebas usan Node; las segundas el pool de Workers configurado.


## HTML persistido y actualización explícita del alt

El sitio público entrega el HTML guardado; sus lecturas no ejecutan el render.
Al cambiar `altText`, `PATCH /api/admin/media/:id` devuelve `staleContent` con los
cuerpos de notas publicadas y los textos about/privacy que usan ese medio.
El aviso no modifica esos HTML. El panel ofrece la acción explícita de
`POST /api/admin/posts/rerender` (editor/admin, `{ ids }`, 1–50 únicos) y
`POST /api/admin/settings/rerender` (admin, `{}`). Cada servicio dueño valida
su JSON almacenado y usa el mismo render y servicio de medios con el alt vigente.

No hay re-render en lecturas ni en segundo plano. Cada nota confirma su HTML y
auditoría en un batch independiente; ajustes confirma ambos documentos juntos.
Los endpoints avanzan la versión y una edición abierta antes debe recargar tras
`EDIT_CONFLICT`. Consulta los contratos de [notas](posts.md),
[ajustes](settings.md) y [medios](media.md) para carreras y errores.
