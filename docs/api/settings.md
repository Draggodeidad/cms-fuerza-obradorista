# Datos del sitio

Contrato compartido: `@fo/shared/schemas/settings` (`updateSettingsSchema`,
`UpdateSettingsInput`, `SiteSettingsDetail`). Fila única `site_settings.id = 1`.
Todas las rutas exigen admin con 2FA y contraseña definitiva. Respuestas con
`x-request-id`, cabeceras de seguridad y `Cache-Control: private, no-store`.

## GET /api/admin/settings

Rol: **admin**. Sin cuerpo, params ni query; una query desconocida se rechaza.
Devuelve **200** con los grupos `hero`, `about`, `contact`, `privacy` y `seo`.
Los documentos JSON son objetos Tiptap, nunca strings. Un documento aún sin
editar del seed (`{}` en BD) se devuelve como `{ "type": "doc", "content": [] }`.
No se modifica la BD al leer.

Ejemplo de respuesta (el token de fecha es ilustrativo):

```json
{
  "id": 1,
  "siteName": "Fuerza Obradorista",
  "tagline": "",
  "hero": {
    "title": "",
    "subtitle": "",
    "mediaId": null,
    "media": null,
    "ctaLabel": null,
    "ctaUrl": null
  },
  "about": {
    "title": "Quiénes somos",
    "contentJson": { "type": "doc", "content": [] },
    "contentHtml": "",
    "mediaId": null,
    "media": null
  },
  "contact": {
    "email": null,
    "phone": null,
    "address": null,
    "mapUrl": null
  },
  "privacy": {
    "contentJson": { "type": "doc", "content": [] },
    "contentHtml": ""
  },
  "seo": {
    "title": "Fuerza Obradorista",
    "description": "",
    "ogMediaId": null,
    "ogMedia": null
  },
  "updatedBy": null,
  "updatedAt": "1970-01-01T00:00:00.000Z"
}
```

`hero.media`, `about.media` y `seo.ogMedia` son `MediaItem` completos cuando hay
imagen: `id`, `r2Key`, `thumbR2Key`, `url`, `thumbUrl`, `originalName`, `mimeType`,
`sizeBytes`, `width`, `height`, `altText`, `credit`, `uploadedBy`, `createdAt` y
`updatedAt`. Metadatos opcionales sin valor se representan como `null`; fechas
ISO UTC con milisegundos. Ver [DTO común](./README.md). Los campos `mediaId` y
`ogMediaId` permiten volver a enviar la selección en PUT.

Errores: 400 `VALIDATION_ERROR` (query), 401 `UNAUTHENTICATED`,
403 `FORBIDDEN` (editor), `TWO_FACTOR_REQUIRED` o `PASSWORD_CHANGE_REQUIRED`,
404 `NOT_FOUND` (falta la fila única), 500 `INTERNAL_ERROR`.

## PUT /api/admin/settings

Rol: **admin**. Sin params ni query. Cuerpo JSON: **todos** los campos editables
más `updatedAt` de la lectura vigente. Reemplaza la configuración completa;
no admite actualizaciones parciales. Campos desconocidos, incluido HTML,
`id`, `updatedBy` y objetos `MediaItem`, se rechazan. Para enviar una lectura
editada, selecciona los campos del cuerpo siguiente y conserva su `updatedAt`.

```json
{
  "siteName": "Fuerza Obradorista",
  "tagline": "Organización y comunidad",
  "hero": {
    "title": "Participa",
    "subtitle": "Conoce nuestro trabajo",
    "mediaId": null,
    "ctaLabel": "Quiénes somos",
    "ctaUrl": "/quienes-somos"
  },
  "about": {
    "title": "Quiénes somos",
    "contentJson": {
      "type": "doc",
      "content": [
        {
          "type": "paragraph",
          "content": [{ "type": "text", "text": "Somos comunidad." }]
        }
      ]
    },
    "mediaId": null
  },
  "contact": {
    "email": "contacto@example.test",
    "phone": "+52 55 1234 5678",
    "address": "Ciudad de México",
    "mapUrl": "https://maps.example.test/ubicacion"
  },
  "privacy": {
    "contentJson": {
      "type": "doc",
      "content": [
        {
          "type": "paragraph",
          "content": [{ "type": "text", "text": "Cuidamos tus datos." }]
        }
      ]
    }
  },
  "seo": {
    "title": "Fuerza Obradorista",
    "description": "Organización y comunidad",
    "ogMediaId": null
  },
  "updatedAt": "1970-01-01T00:00:00.000Z"
}
```

El token anterior es ilustrativo; envía el valor real recibido por GET.

| Campo                                            | Validación                                                                                                                                                           |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `siteName`                                       | Texto recortado de 1–300 caracteres.                                                                                                                                 |
| `tagline`, `hero.subtitle`, `seo.description`    | Texto recortado de hasta 2000 caracteres.                                                                                                                            |
| `hero.title`, `about.title`, `seo.title`         | Texto recortado de hasta 300 caracteres; vacío permitido.                                                                                                            |
| `hero.ctaLabel`                                  | Texto recortado de hasta 300 caracteres o `null`.                                                                                                                    |
| `hero.ctaUrl`                                    | Hasta 2048 caracteres; URL absoluta `https://` o ruta que empieza por `/` y no por `//`; también `null`. Sin espacios, controles, barras invertidas ni credenciales. |
| `hero.mediaId`, `about.mediaId`, `seo.ogMediaId` | UUID v7 de un medio existente o `null`.                                                                                                                              |
| `about.contentJson`, `privacy.contentJson`       | Documento de la lista cerrada de [contenido](./content.md); todas sus imágenes deben existir.                                                                        |
| `contact.email`                                  | Correo válido de hasta 254 caracteres o `null`.                                                                                                                      |
| `contact.phone`                                  | Texto recortado de hasta 100 caracteres o `null`.                                                                                                                    |
| `contact.address`                                | Texto recortado de hasta 2000 caracteres o `null`.                                                                                                                   |
| `contact.mapUrl`                                 | URL absoluta `https://` de hasta 2048 caracteres o `null`; sin espacios, controles, barras invertidas ni credenciales.                                               |
| `updatedAt`                                      | Obligatorio; fecha ISO UTC con milisegundos, igual a la última lectura.                                                                                              |

Para vaciar un documento, envía `{ "type": "doc", "content": [] }`. Para
retirar un medio, CTA o dato de contacto opcional, envía `null`.
El servidor valida ambos documentos con T03, resuelve medios con
`getMediaByIds`, genera `contentHtml` con `renderContent` y guarda JSON compacto
para la búsqueda de usos S-9. Nunca toma HTML del cliente. También comprueba la
existencia de hero/about/OG antes de escribir. Medios faltantes producen 400:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Algunas imágenes ya no están disponibles. Selecciónalas de nuevo.",
    "details": { "mediaIds": ["019ab4d5-1234-7000-8000-000000000001"] }
  }
}
```

Respuesta **200**: mismo `SiteSettingsDetail` que GET, con todos los valores del
cuerpo, `about.contentHtml: "<p>Somos comunidad.</p>"`,
`privacy.contentHtml: "<p>Cuidamos tus datos.</p>"`, `updatedBy` del admin y un
`updatedAt` nuevo. El token avanza incluso con dos escrituras en el mismo
milisegundo. La comparación se realiza también en el UPDATE de BD; solo una
petición que usa el mismo token puede guardar. Un token viejo produce
409 `EDIT_CONFLICT` sin sobrescribir ni auditar el intento rechazado.

Cada guardado exitoso espera a `audit.record` en la misma petición:
`action = update`, `entityType = site_settings`, `entityId = "1"`, con ID y
copia de correo del autor. `updatedBy` se asigna en servidor.

Errores: 400 `VALIDATION_ERROR` (cuerpo, query, token ausente o mal formado,
contenido o medios), 401 `UNAUTHENTICATED`, 403 `FORBIDDEN` (editor),
`TWO_FACTOR_REQUIRED` o `PASSWORD_CHANGE_REQUIRED`, 404 `NOT_FOUND`,
409 `EDIT_CONFLICT`, 500 `INTERNAL_ERROR`. Todos usan el
[envelope común](./README.md).

Verificación: `pnpm --filter @fo/server test -- settings`.


## POST /api/admin/settings/rerender

Solo admin con 2FA. Sin query; cuerpo JSON **`{}` estricto**, sin `updatedAt`,
HTML ni JSON de contenido del cliente. Responde **200** con `SiteSettingsDetail`
completo, la misma forma del GET/PUT y su nueva versión.

Carga el singleton `id=1`, normaliza los `{}` iniciales como documentos vacíos,
valida about/privacy y resuelve sus medios actuales. Regenera ambos HTML con el
render existente. Solo modifica ambos HTML, `updatedBy` y `updatedAt` monótono
(al menos +1 ms); conserva JSON y demás campos. Un único batch con CAS de la
versión leída confirma los dos HTML y `update site_settings`, `entityId: "1"`,
`metadata.change = "content_rerendered"`. La auditoría usa el actor de la sesión.

Sin fila: 404 `NOT_FOUND`; CAS perdido: 409 `EDIT_CONFLICT` sin evento del
perdedor; imagen faltante o cuerpo/query extra: 400 `VALIDATION_ERROR`; fallo de
auditoría: 500 `INTERNAL_ERROR`, sin persistir ninguno de los HTML ni su versión.
Sin sesión: 401; editor: 403 `FORBIDDEN`; admin sin 2FA: 403
`TWO_FACTOR_REQUIRED`; también aplican los gates comunes de contraseña.

Un PUT preparado antes del re-render conserva una versión vieja y se rechaza
con 409: «Este contenido cambió por otra persona o por una actualización
automática. Recarga antes de guardar.» El editor ve el aviso de medios, pero
esta acción requiere un admin. Las lecturas públicas siguen usando el HTML
persistido: editar el alt por sí solo no cambia about ni privacidad.
