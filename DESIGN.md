---
version: alpha
name: Fuerza Obradorista
description: >-
  Sistema visual del portal de Fuerza Obradorista: sitio público tipo periódico
  (landing, notas y galería) y panel de administración (CMS). Toma la identidad
  del partido: logotipo en slab serif muy pesada, guinda, negro y papel.
colors:
  primary: "#7A1E2B"
  on-primary: "#FFFFFF"
  primary-deep: "#561620"
  primary-soft: "#F2E6E7"
  ink: "#141414"
  paper: "#F7F5F0"
  surface: "#FFFFFF"
  surface-sunken: "#EFECE6"
  muted: "#5E5A54"
  subtle: "#7A746C"
  rule: "#DDD8CF"
  rule-strong: "#141414"
  accent-green: "#0E5A38"
  success: "#0E5A38"
  success-soft: "#E3EFE8"
  warning: "#8A5A00"
  warning-soft: "#F6EBD5"
  error: "#B3261E"
  error-soft: "#FBE9E7"
  focus: "#1F4FD1"
typography:
  display-xl:
    fontFamily: Alfa Slab One
    fontSize: 64px
    fontWeight: 400
    lineHeight: 1.0
    letterSpacing: -0.01em
  display-lg:
    fontFamily: Alfa Slab One
    fontSize: 44px
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: -0.01em
  headline-xl:
    fontFamily: Zilla Slab
    fontSize: 40px
    fontWeight: 700
    lineHeight: 1.1
  headline-lg:
    fontFamily: Zilla Slab
    fontSize: 32px
    fontWeight: 700
    lineHeight: 1.15
  headline-md:
    fontFamily: Zilla Slab
    fontSize: 24px
    fontWeight: 700
    lineHeight: 1.2
  headline-sm:
    fontFamily: Zilla Slab
    fontSize: 20px
    fontWeight: 600
    lineHeight: 1.25
  kicker:
    fontFamily: Zilla Slab
    fontSize: 13px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: 0.18em
  ui-title:
    fontFamily: Libre Franklin
    fontSize: 24px
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: -0.01em
  ui-section:
    fontFamily: Libre Franklin
    fontSize: 18px
    fontWeight: 600
    lineHeight: 1.3
  body-lg:
    fontFamily: Libre Franklin
    fontSize: 18px
    fontWeight: 400
    lineHeight: 1.65
  body-md:
    fontFamily: Libre Franklin
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.55
  body-sm:
    fontFamily: Libre Franklin
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  label-md:
    fontFamily: Libre Franklin
    fontSize: 14px
    fontWeight: 600
    lineHeight: 1.3
  label-sm:
    fontFamily: Libre Franklin
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: 0.02em
  data:
    fontFamily: Libre Franklin
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.4
    fontFeature: '"tnum" 1'
rounded:
  none: 0px
  sm: 2px
  md: 4px
  lg: 8px
  full: 9999px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  3xl: 64px
  4xl: 96px
  gutter: 16px
  page-max: 1200px
  reading-max: 680px
  sidebar: 248px
  touch-target: 44px
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
  exit:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-in
  sheet:
    duration: 280ms
    delay: 0ms
    timingFunction: cubic-bezier(0.32, 0.72, 0, 1)
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: 12px
    height: 44px
  button-primary-hover:
    backgroundColor: "{colors.primary-deep}"
    textColor: "{colors.on-primary}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: 12px
    height: 44px
  button-ghost:
    backgroundColor: transparent
    textColor: "{colors.ink}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: 12px
    height: 44px
  button-destructive:
    backgroundColor: "{colors.error}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: 12px
    height: 44px
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: 12px
    height: 44px
  kicker-category:
    textColor: "{colors.primary}"
    typography: "{typography.kicker}"
  badge-status-draft:
    backgroundColor: "{colors.surface-sunken}"
    textColor: "{colors.muted}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: 4px
  badge-status-published:
    backgroundColor: "{colors.success-soft}"
    textColor: "{colors.success}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: 4px
  badge-status-archived:
    backgroundColor: "{colors.warning-soft}"
    textColor: "{colors.warning}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: 4px
  card-news:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: 16px
  masthead:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    height: 64px
  footer:
    backgroundColor: "{colors.primary-deep}"
    textColor: "{colors.on-primary}"
    padding: 48px
  admin-sidebar:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    width: 248px
  admin-nav-item-active:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.primary-deep}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: 8px
  embed-facade:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.md}"
    padding: 16px
  toast:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.lg}"
    padding: 12px
  dialog:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: 24px
---

# Fuerza Obradorista — Design System

> **Estado:** provisional. Los colores se tomaron de las piezas actuales del partido (logotipo, lona y cartel). Las tipografías son equivalentes libres de Google Fonts. Cuando llegue el manual de marca (§15.3 de `PROYECTO.md`), se reemplazan los valores aquí y en `app.css`, y este archivo sigue siendo la fuente de verdad.

## Overview

**Concepto: "el periódico del movimiento".** El sitio se ve como un diario impreso de organización política: papel cálido, tinta negra, titulares en slab serif y guinda como color de lucha. No es una landing de startup ni un folleto de campaña. Es un medio de información con identidad partidista.

La identidad nace del logotipo. "FUERZA" está en una slab serif negra muy pesada y "OBRADORISTA" va en guinda, en mayúsculas y con mucho espaciado. Estos dos recursos se repiten en todo el sistema:

- La **slab pesada** aparece solo en momentos grandes (hero, títulos de sección de la landing).
- La **línea en mayúsculas espaciadas** se usa como *kicker* (antetítulo) en categorías y etiquetas: "COMUNICADO", "GALERÍA".

El sistema tiene **dos superficies** que comparten tokens pero no tienen el mismo carácter:

| | Sitio público | Panel (CMS) `/admin` |
|---|---|---|
| Carácter | Editorial, con voz, contrastado | Sereno, funcional, casi neutro |
| Fondo | `paper` | `surface` y `surface-sunken` |
| Titulares | Alfa Slab One / Zilla Slab | Libre Franklin (`ui-title`) |
| Guinda | Kickers, reglas, pie de página, CTA | Solo para la acción principal y el ítem activo |
| Prioridad | Leer y compartir desde el celular | Publicar sin errores, también desde el celular |

Quien usa el CMS no es técnico. El panel no debe impresionar: debe ser obvio.

## Colors

- **`primary` guinda `#7A1E2B`**: tomado de "OBRADORISTA" en el logotipo. Es el color de marca. En el sitio público se usa en kickers, en la regla gruesa bajo el encabezado, en enlaces y en el CTA. En el CMS solo se usa en el botón de la acción principal de cada pantalla y en el ítem activo del menú. Contraste sobre blanco: 10.2:1.
- **`primary-deep` `#561620`**: es el guinda oscuro de la lona. Se usa en el hover del botón principal y como fondo del pie de página del sitio.
- **`primary-soft` `#F2E6E7`**: fondo del ítem activo en el menú del CMS y de selecciones sutiles. Nunca como fondo de texto largo.
- **`ink` `#141414`**: el negro de "FUERZA". Se usa en el texto principal y en las reglas editoriales.
- **`paper` `#F7F5F0`**: fondo del sitio público, un blanco cálido de papel. El blanco puro (`surface`) se reserva para las tarjetas y para el CMS.
- **`muted` `#5E5A54`**: texto secundario (fechas, pies de foto, ayudas). Cumple AA sobre `paper` (6.3:1).
- **`subtle` `#7A746C`**: solo para placeholders e íconos decorativos, no para texto informativo.
- **`rule` `#DDD8CF`**: bordes y divisores finos. No sirve para texto.
- **`accent-green` `#0E5A38`**: verde del cartel. Es un acento escaso, casi nunca visible en el sitio. En el CMS funciona como color de **éxito** y del estado "Publicada".
- **Estados de las notas y álbumes** en el CMS:
  - Borrador: `surface-sunken` con `muted`.
  - Publicada: `success-soft` con `success`.
  - Archivada: `warning-soft` con `warning`.
  - Siempre llevan texto, nunca solo color.
- **`error` `#B3261E`**: es más brillante y anaranjado que el guinda para no confundirse con la marca. Siempre va acompañado de un ícono y un mensaje.
- **`focus` `#1F4FD1`**: anillo de foco visible. Es azul a propósito, para que no se pierda contra el guinda.

## Typography

Las fuentes son provisionales hasta tener las oficiales, y las tres son de Google Fonts:

- **Alfa Slab One** (`display-*`): es la slab más cercana al "FUERZA" del logotipo. Se usa solo en el hero y en los títulos de sección de la landing, como mucho una vez por pantalla. Nunca en párrafos, en el CMS ni por debajo de 32px.
- **Zilla Slab** (`headline-*`, `kicker`): titulares de notas, tarjetas y títulos de álbum. Es la voz de periódico. El `kicker` siempre va en **MAYÚSCULAS** con el espaciado del token, imitando la línea "OBRADORISTA".
- **Libre Franklin** (`body-*`, `label-*`, `ui-*`, `data`): texto de lectura e interfaz. Viene de la tradición Franklin Gothic de los diarios. Es la única familia del CMS.

Reglas:

- Cuerpo de las notas: `body-lg` con un ancho máximo de 680px (`reading-max`), es decir, entre 60 y 75 caracteres por línea.
- En el celular el hero baja de `display-xl` a `display-lg`, y el título de la nota de `headline-xl` a `headline-lg`.
- Las tablas y cifras del CMS usan `data` (números tabulares).
- Las fechas siempre van en formato mexicano: "26 de noviembre de 2026".

## Layout

- **Base de 4px.** Escala: 4 · 8 · 16 · 24 · 32 · 48 · 64 · 96.
- **Sitio público:** se diseña primero para celular (375px) y luego para escritorio (1280px), con un contenedor máximo de 1200px y gutter de 16px en móvil y 24px en escritorio.
  - **Encabezado:** logotipo a la izquierda y navegación (Notas · Galería · Quiénes somos · Contacto). Debajo lleva una regla de 4px en `primary` y, encima, una línea fina en `ink`, como la cabecera de un diario.
  - **Landing:** hero → nota destacada grande + 6 recientes en rejilla (1 columna en móvil, 3 en escritorio) → quiénes somos → últimos álbumes → redes → contacto. Las secciones se separan con reglas horizontales y títulos con kicker, no con tarjetas flotantes.
  - **Detalle de nota:** columna de lectura centrada de 680px. La portada puede ir a ancho completo, hasta 1200px.
- **Panel (CMS):**
  - **Escritorio:** barra lateral fija de 248px y contenido de hasta 1080px. Arriba va el título de la pantalla (`ui-title`) con la acción principal a la derecha.
  - **Móvil:** la barra lateral se vuelve un menú en hoja inferior (*sheet*). La acción principal queda fija abajo, al alcance del pulgar. Las tablas se convierten en listas de tarjetas.
  - Los formularios van en una columna de hasta 640px, y el editor de notas en dos zonas: contenido a la izquierda y panel de publicación (estado, categoría, portada, destacada, SEO) a la derecha. En móvil, ese panel pasa abajo.
- **Objetivos táctiles:** mínimo 44×44px.

## Elevation & Depth

Es un diseño plano, como el papel. La profundidad se marca con **reglas y bordes**, no con sombras.

- Las tarjetas del sitio público no tienen sombra. Se separan con una regla `rule` o con espacio.
- En el CMS, las superficies son `surface` con un borde de 1px en `rule`, sobre un fondo `surface-sunken`.
- Solo los elementos que flotan llevan sombra: menús, popovers, diálogos y toasts. Una sola sombra suave: `0 8px 24px rgba(20,20,20,0.12)`.
- No se usan desenfoques, *glassmorphism* ni degradados decorativos.

## Shapes

La marca es de bloque y de imprenta: esquinas casi rectas.

- **Sitio público:** las imágenes y tarjetas usan `none` o `sm` (2px). Los botones van en `md` (4px).
- **CMS:** los controles van en `md` (4px) y los diálogos y toasts en `lg` (8px).
- `full` solo se usa en badges de estado y avatares.
- Las fotos de portada en las tarjetas van en proporción **16:9**. Las imágenes Open Graph se recortan a 1200×630.

## Motion & Micro-interaction

El movimiento informa, no decora.

- **`state-change` (120ms):** hover, cambio de estado de un botón, check.
- **`enter` (220ms, ease-out fuerte):** aparición de popovers, toasts y diálogos. Escalan desde 0.97 con *fade*, nunca desde 0.
- **`exit` (150ms):** las salidas siempre son más rápidas que las entradas.
- **`sheet` (280ms):** hojas inferiores y menú móvil.
- Al reordenar fotos arrastrando, el elemento levantado sube 2px con sombra, y los demás se recolocan con `enter`.
- Al pulsar un botón, se comprime a una escala de 0.98.
- El sitio público casi no tiene animación: no hay *parallax*, ni contadores animados, ni apariciones al hacer scroll.
- Con `prefers-reduced-motion` se quitan las transformaciones y solo quedan *fades* de 0–120ms.

## Voice & Content Strategy

- **Idioma:** español de México.
- **Sitio:** tono institucional, directo y cercano. Los titulares son frases claras, no *clickbait*. El lema "No mentir, no robar, no traicionar al pueblo" puede aparecer como cita en el hero o en Quiénes somos, pero no en todas partes.
- **CMS:** frases cortas y verbos en imperativo amable: "Publicar", "Guardar borrador", "Subir fotos". Nada de jerga técnica: no se dice "slug", sino "Dirección de la nota (URL)"; no "media", sino "Imágenes"; no "embed", sino "Insertar publicación de redes".
- **Errores:** dicen qué pasó y qué hacer. Se muestra el `message` en español que devuelve la API, por ejemplo: "Otra persona modificó esta nota. Recarga para ver su versión."
- **Estados vacíos:** guían al siguiente paso. Por ejemplo: "Aún no hay notas. Crea la primera" con su botón.
- **Confirmaciones destructivas:** piden escribir el nombre del elemento.
- **Textos de ejemplo** para los diseños: noticias de asambleas, recorridos y comunicados con nombres de municipios mexicanos. Nunca *lorem ipsum*.

## Components

**Sitio público**

- **Encabezado:** logotipo, navegación y botón de menú en móvil, con doble regla inferior (fina en `ink` + 4px en `primary`).
- **Hero:** foto institucional a todo el ancho con capa oscura `ink` al 55%. Lleva el título en `display`, el subtítulo en `body-lg` y un CTA opcional (`button-primary`).
- **Nota destacada:** imagen grande 16:9, kicker, titular `headline-lg`, resumen y fecha.
- **Tarjeta de nota (`card-news`):** imagen 16:9, kicker de categoría, titular `headline-sm` (máximo 3 líneas) y fecha en `muted`.
- **Kicker de categoría:** `NOTICIA` · `COMUNICADO` · `ACTUALIZACIÓN`, en `primary`.
- **Botones para compartir:** WhatsApp (el primero y más visible), Facebook, X y "Copiar enlace".
- **Fachada de publicación insertada (`embed-facade`):** tarjeta oscura con la marca de la plataforma, el texto "Ver video de YouTube" o "Ver publicación en X", un botón de reproducir y un enlace a la publicación original. En YouTube muestra la miniatura del video.
- **Cuadrícula de álbumes:** portada, título, fecha y lugar del evento.
- **Visor de fotos:** pantalla completa sobre `ink`, con pie de foto, contador "3 de 24", flechas, gestos táctiles y tecla Esc para cerrar.
- **Pie de página:** fondo `primary-deep` con redes, contacto y enlace al aviso de privacidad.

**Panel (CMS)** — basado en shadcn-svelte, personalizado con estos tokens.

- **Barra lateral:** logotipo pequeño y secciones (Inicio, Notas, Galería, Imágenes, Redes, Sitio, Usuarios, Bitácora, Mi cuenta). Las opciones solo para admin se ocultan a los editores.
- **Encabezado de pantalla:** título, descripción de una línea y acción principal.
- **Tabla de datos:** búsqueda y filtros arriba, paginación abajo con el texto "Mostrando 1–20 de 134". En móvil se convierte en lista de tarjetas.
- **Badges de estado:** Borrador · Publicada · Archivada.
- **Editor de notas:** barra de herramientas fija con la lista cerrada de formatos: H2, H3, negrita, cursiva, subrayado, enlace, listas, cita, separador, imagen y "Insertar publicación". El área de escritura usa la tipografía real del sitio (Zilla Slab para títulos y Libre Franklin para el cuerpo), para que se vea como quedará publicado.
- **Selector de imagen:** diálogo con dos pestañas, "Biblioteca" y "Subir nueva", y campo de texto alternativo obligatorio.
- **Subida múltiple:** lista de archivos con miniatura, barra de progreso individual y botón "Reintentar" en cada uno.
- **Diálogo de confirmación destructiva:** título, consecuencia explicada y campo para escribir el nombre del elemento. El botón `button-destructive` se activa solo cuando el nombre coincide.
- **Toasts:** abajo al centro en móvil y abajo a la derecha en escritorio.
- **Aviso de cambios sin guardar:** barra superior discreta con "Tienes cambios sin guardar" y el botón Guardar.

## Do's and Don'ts

**Sí**

- Sí usar la slab pesada con moderación: su fuerza viene de que aparece poco.
- Sí separar secciones con reglas y espacio, como en un periódico.
- Sí diseñar primero para celular: la mayoría llega desde WhatsApp en el teléfono.
- Sí poner siempre texto en los estados; el color solo refuerza.
- Sí mantener el foco visible en todos los controles.
- Sí usar fotos reales del movimiento (asambleas, recorridos, gente). En los diseños se usan *placeholders* grises con la etiqueta "Foto".

**No**

- No usar degradados, *glassmorphism*, neón, sombras grandes ni esquinas muy redondeadas.
- No usar el Escudo Nacional ni la bandera como decoración de fondo. Su uso está regulado por ley y debe validarse con el área jurídica.
- No usar los listones tricolores ni las texturas de cartel generado: el sitio es un medio, no un póster.
- No usar íconos 3D, ilustraciones genéricas de personas, emojis en la interfaz ni *lorem ipsum*.
- No poner el guinda en grandes superficies dentro del CMS.
- No poner texto en `subtle` ni en `rule` si es información importante.
- No agregar colores fuera de esta paleta.
