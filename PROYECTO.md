# Fuerza Obradorista — Portal Web Institucional Autoadministrable

> Documento de planeación del proyecto. Es la referencia para empezar a construir.
> Fecha: 26 de noviembre de 2026 · Estado: **planeación aprobada; todas las decisiones de la §17 están confirmadas**.
> Archivos relacionados: [`database.sql`](./database.sql) (esquema de base de datos de referencia).

---

## Índice

1. [Resumen del proyecto](#1-resumen-del-proyecto)
2. [Objetivos, alcance y criterio de terminado](#2-objetivos-alcance-y-criterio-de-terminado)
3. [Usuarios y permisos](#3-usuarios-y-permisos)
4. [Sitio público: mapa y contenido](#4-sitio-público-mapa-y-contenido)
5. [Panel de administración (CMS)](#5-panel-de-administración-cms)
6. [Stack tecnológico](#6-stack-tecnológico)
7. [Arquitectura](#7-arquitectura)
8. [Estructura del monorepo](#8-estructura-del-monorepo)
9. [Modelo de datos](#9-modelo-de-datos)
10. [API (Hono)](#10-api-hono)
11. [Autenticación, autorización y Turnstile](#11-autenticación-autorización-y-turnstile)
12. [Gestión de imágenes (R2)](#12-gestión-de-imágenes-r2)
13. [Caché y rendimiento](#13-caché-y-rendimiento)
14. [Seguridad](#14-seguridad)
15. [SEO, compartir en redes y accesibilidad](#15-seo-compartir-en-redes-y-accesibilidad)
16. [Buenas prácticas de desarrollo](#16-buenas-prácticas-de-desarrollo)
17. [Registro de decisiones](#17-registro-de-decisiones)
18. [Entornos, despliegue y respaldos](#18-entornos-despliegue-y-respaldos)
19. [Costos estimados](#19-costos-estimados)
20. [Roadmap por fases](#20-roadmap-por-fases)
21. [Riesgos y mitigaciones](#21-riesgos-y-mitigaciones)
22. [Después del MVP](#22-después-del-mvp)

---

## 1. Resumen del proyecto

**Qué es:** el portal web oficial del partido político **Fuerza Obradorista**. Es una landing informativa con estilo de sitio de noticias: notas, comunicados, actualizaciones y galería de fotos. Incluye un **panel de administración (CMS)** para que el equipo del partido maneje el contenido sin ayuda técnica.

**Para quién:**

- **Público general** (ciudadanía, simpatizantes, medios): se informa de la actividad del partido. Casi siempre llega **desde un enlace compartido** en WhatsApp, Facebook o X, y desde el celular.
- **Equipo de comunicación del partido:** publica notas, sube fotos y actualiza las redes y los datos de contacto.

**Principios del producto:**

1. **Simple de administrar.** Quien publica no es técnico. Cada acción del panel se aprende en minutos.
2. **Rápido en el celular.** La mayoría de las visitas son móviles y pueden venir de redes lentas.
3. **Se ve bien al compartir.** Cada nota tiene su propia URL con imagen, título y resumen para la vista previa en redes.
4. **Seguro y auditable.** Es un sitio político y puede ser blanco de ataques. Cada cambio queda registrado con su autor.
5. **Costo casi cero.** Corre por completo en Cloudflare.

---

## 2. Objetivos, alcance y criterio de terminado

### 2.1 Dentro del MVP

| # | Módulo | Qué incluye |
|---|--------|-------------|
| 1 | **Notas / noticias** | Título, slug, resumen, cuerpo con editor visual, portada, categoría (Noticia · Comunicado · Actualización), estado (borrador / publicada / archivada), destacada, SEO opcional. |
| 2 | **Galería** | Álbumes con varias fotos, pie de foto, orden, fecha y lugar del evento. |
| 3 | **Redes sociales** | Lista editable de redes (plataforma, URL, usuario), con orden y visibilidad. |
| 4 | **Datos del sitio** | Hero (título, subtítulo, imagen, botón), "Quiénes somos", contacto, aviso de privacidad y SEO por defecto. |
| — | **Usuarios** | Roles admin y editor, sin registro público. |
| — | **Auditoría** | Bitácora de quién hizo qué y cuándo. |

### 2.2 Fuera del MVP (ver §22)

Eventos/agenda, formulario de contacto o afiliación, newsletter, videoteca propia (los videos de YouTube sí se pueden insertar en las notas, §5.4), buscador, publicación programada, multi-idioma, correos transaccionales y dominio propio.

### 2.3 Criterio de "MVP terminado"

El MVP está terminado cuando:

- [ ] El sitio público y el panel están **desplegados en Cloudflare Workers** (en `*.workers.dev` mientras no haya dominio).
- [ ] Un editor puede **crear, editar, publicar, despublicar y archivar** notas con portada e imágenes dentro del texto.
- [ ] Un editor puede **crear álbumes**, subir varias fotos, ponerles pie y reordenarlas.
- [ ] Un admin puede **editar las redes sociales, el hero, "Quiénes somos", el contacto y el aviso de privacidad**.
- [ ] Un admin puede **crear usuarios, cambiar roles y bloquear cuentas**.
- [ ] El login está protegido con **Turnstile** y **límite de intentos**.
- [ ] Cada nota publicada tiene **metadatos Open Graph** correctos (comprobado con las herramientas de vista previa de Facebook y X).
- [ ] La **bitácora de auditoría** registra las acciones del panel.
- [ ] Lighthouse móvil da **≥ 90** en Rendimiento, Accesibilidad, Buenas prácticas y SEO en `/` y `/notas/[slug]`.
- [ ] Las pruebas pasan y el despliegue sale desde CI.
- [ ] Hay una **guía de uso del panel** de una página para el equipo del partido.

### 2.4 Idioma

Solo **español (México)**: `lang="es-MX"`, fechas en formato local ("26 de noviembre de 2026") y zona horaria `America/Mexico_City`. No se monta infraestructura i18n. Los textos de la interfaz se centralizan en un archivo de constantes por si algún día se traduce.

---

## 3. Usuarios y permisos

No hay registro público. Las cuentas las **crea un admin** desde el panel.

| Acción | Admin | Editor |
|--------|:-----:|:------:|
| Crear y editar notas | ✅ | ✅ |
| Publicar / despublicar / archivar notas | ✅ | ✅ |
| **Eliminar** notas | ✅ | ❌ |
| Crear y editar álbumes y fotos | ✅ | ✅ |
| **Eliminar** álbumes | ✅ | ❌ |
| Subir imágenes a la biblioteca | ✅ | ✅ |
| **Eliminar** imágenes de la biblioteca | ✅ | ❌ |
| Redes sociales | ✅ | ❌ |
| Datos del sitio (hero, quiénes somos, contacto, privacidad) | ✅ | ❌ |
| Categorías | ✅ | ❌ |
| Usuarios (crear, rol, bloquear, restablecer contraseña) | ✅ | ❌ |
| Ver la bitácora de auditoría | ✅ | ❌ |

El editor **publica directamente**, sin aprobación de un admin (D-A1). Cada publicación queda en la bitácora con su autor.

**Reglas:**

- Siempre debe quedar **al menos un admin activo**. El sistema impide que el último admin pierda su rol o sea bloqueado.
- Ningún usuario puede cambiar su propio rol.
- La autenticación de dos factores (TOTP) es **obligatoria para el rol admin** y opcional para editores (D-A3). Un admin sin 2FA activado solo puede entrar a `/admin/cuenta` para configurarlo; el resto del panel queda bloqueado hasta que lo active.

---

## 4. Sitio público: mapa y contenido

| Ruta | Contenido | Notas |
|------|-----------|-------|
| `/` | **Landing**: hero → notas destacadas y recientes → quiénes somos → galería (últimos álbumes) → redes → contacto | Todo sale de la BD; nada queda escrito en el código. |
| `/notas` | Listado paginado (`?pagina=2`) con filtro por categoría (`?categoria=comunicados`) | 12 notas por página. |
| `/notas/[slug]` | Detalle de la nota: portada, fecha, categoría, cuerpo, botones para compartir (WhatsApp, Facebook, X, copiar enlace) y notas relacionadas | Open Graph y JSON-LD `NewsArticle`. Si el slug cambió, hace un 301 al nuevo. |
| `/galeria` | Lista de álbumes publicados | |
| `/galeria/[slug]` | Fotos del álbum con visor a pantalla completa | Navegable con teclado y con gestos en el celular. |
| `/aviso-de-privacidad` | Texto editable desde el panel | El contenido lo provee el área jurídica. |
| `/sitemap.xml` | Sitemap dinámico | |
| `/robots.txt` | Bloquea `/admin` y `/api` | Mientras se use `workers.dev`, bloquea todo (§15). |
| `/notas/rss.xml` | Feed RSS de notas | Útil para medios y agregadores. |

**Elementos globales:** encabezado con logo y navegación, pie con redes, contacto y aviso de privacidad, página 404 con la marca, y página de error genérica que no expone detalles técnicos.

**Contenido archivado:** si una nota o álbum se archiva, el público ve 404. El contenido sigue en la BD y en el panel.

---

## 5. Panel de administración (CMS)

Vive en `/admin`, dentro de la misma aplicación.

### 5.1 Pantallas

| Ruta | Pantalla |
|------|----------|
| `/admin/login` | Correo y contraseña, Turnstile y código 2FA si aplica |
| `/admin` | Inicio: accesos rápidos ("Nueva nota", "Nuevo álbum"), últimas notas y borradores pendientes |
| `/admin/notas` | Tabla con búsqueda por título y filtros por estado y categoría |
| `/admin/notas/nueva`, `/admin/notas/[id]` | Editor de nota |
| `/admin/notas/[id]/vista-previa` | Vista previa con el diseño público (también para borradores) |
| `/admin/galeria`, `/admin/galeria/[id]` | Álbumes: subida múltiple, pies de foto, reordenar arrastrando, elegir portada |
| `/admin/medios` | Biblioteca de imágenes: buscar, editar texto alternativo y crédito, ver dónde se usa cada imagen |
| `/admin/redes` | Redes sociales: agregar, editar, ocultar, reordenar |
| `/admin/sitio` | Hero, quiénes somos, contacto, aviso de privacidad, SEO por defecto |
| `/admin/usuarios` | Usuarios y roles (solo admin) |
| `/admin/bitacora` | Bitácora de auditoría (solo admin) |
| `/admin/cuenta` | Mi cuenta: cambiar contraseña, activar 2FA, cerrar otras sesiones |

### 5.2 Flujo de una nota

```
 [Borrador] ──publicar──▶ [Publicada] ──archivar──▶ [Archivada]
     ▲                        │                          │
     └──────despublicar───────┘                          │
     └──────────────────restaurar────────────────────────┘
```

- **Al publicar por primera vez** se asigna `published_at`. Si se despublica y se vuelve a publicar, la fecha original se conserva. El editor puede corregirla a mano, por ejemplo si se publica tarde la nota de un evento pasado.
- **Slug:** se genera del título (sin acentos y en minúsculas, con guiones: "Asamblea en Tabasco" → `asamblea-en-tabasco`). Si ya existe, se le agrega un sufijo. Se puede editar. **Si se cambia el slug de una nota ya publicada, el slug anterior se guarda en `post_slug_redirect`** para que los enlaces compartidos no se rompan.
- **Guardado:** guardado manual con el botón "Guardar". También hay un respaldo local automático (localStorage) cada pocos segundos, para que un cierre accidental de la pestaña no haga perder el texto. Al salir con cambios sin guardar, el panel pide confirmación.
- **Validación para publicar:** se exige título, resumen, categoría y portada con texto alternativo. Un borrador puede guardarse incompleto.

### 5.3 Editor de texto (Tiptap)

- **Formatos permitidos (lista cerrada):** párrafo, títulos H2 y H3 (el H1 es el título de la nota), negrita, cursiva, subrayado, enlace, lista con viñetas, lista numerada, cita, separador, imagen (elegida de la biblioteca o subida en el momento, con pie) y **publicación insertada de redes** (§5.4).
- **Se guarda** el documento JSON de Tiptap (`content_json`), que es lo que se edita. El servidor genera el HTML (`content_html`) al guardar.
- **Al pegar desde Word o WhatsApp** se limpia el formato y solo quedan los formatos permitidos.

### 5.4 Publicaciones insertadas de redes (embeds)

El editor puede insertar en el cuerpo de una nota un video o una publicación de redes **pegando su URL**.

**Plataformas permitidas (lista cerrada):** YouTube, X, Facebook (publicaciones y videos), Instagram y TikTok.

**Cómo se guarda:**

- Es un nodo propio de Tiptap (`embed`) que guarda solo `{ provider, id, url }`, por ejemplo `{ youtube, "dQw4w9WgXcQ", "https://youtu.be/…" }`.
- **Nunca se guarda el código HTML que da la red social** (el "código para insertar"). El servidor extrae el `provider` y el `id` validando la URL con patrones Zod por plataforma. Si la URL no coincide con ninguno, se rechaza con el mensaje "Esta URL no es de una plataforma permitida".
- El HTML final lo genera el servidor a partir de `provider` e `id`, igual que el resto del contenido. Por eso sigue siendo seguro por construcción (§14).

**Cómo se muestra en el sitio público: fachada de "clic para cargar"**

- Al cargar la página **no se carga nada de la red social**. Se muestra una tarjeta liviana con la marca de la plataforma, el texto "Ver publicación en X / video de YouTube" y un botón para reproducir.
- Para YouTube la tarjeta usa la miniatura del video, que se trae desde `i.ytimg.com`.
- **Al hacer clic** se carga el contenido real:
  - Con iframe en YouTube (`youtube-nocookie.com`), Facebook, Instagram y TikTok.
  - Con el script oficial de widgets en X.
- La tarjeta siempre incluye el **enlace directo a la publicación original**. Si la publicación se borra o la red está caída, el lector todavía puede abrirla.

**Por qué la fachada:**

- **Rendimiento:** cada embed carga entre 0.5 y 2 MB de JavaScript de terceros. Con la fachada la nota sigue siendo rápida (§13.3).
- **Privacidad:** las redes no rastrean al visitante hasta que este decide ver el contenido. El aviso de privacidad debe mencionar que al pulsar "ver" se carga contenido de terceros.
- **Seguridad:** solo los dominios de esas 5 plataformas entran en la CSP (§14) y solo se cargan bajo demanda.

**En el panel:** la vista previa del editor muestra la misma fachada. Existe el botón "Probar" para cargar el contenido real y confirmar que la URL es correcta.

### 5.5 Experiencia de uso

- Diseño **responsive**: el equipo puede publicar desde el celular, por ejemplo durante un evento.
- Mensajes de éxito y error claros, en español y sin jerga.
- Las acciones destructivas (eliminar o archivar) piden **confirmación con el nombre del elemento**.
- Los estados vacíos guían al usuario ("Aún no hay notas. Crea la primera").

---

## 6. Stack tecnológico

| Capa | Tecnología | Por qué |
|------|------------|---------|
| Frontend público | **SvelteKit + TypeScript** (Svelte 5, runes) | SSR rápido, poco JavaScript en el cliente y buen SEO. |
| Panel administrativo | **SvelteKit + TypeScript** (la misma app, ruta `/admin`) | Un solo deploy y una sola sesión (§17 D-1). |
| Componentes UI | **shadcn-svelte** (+ Formsnap / Superforms para formularios) | Componentes accesibles; el código es nuestro y se puede personalizar con la marca. |
| Estilos | **Tailwind CSS v4** | Los colores, tipografías y espacios de la marca se definen como tokens de tema. |
| Backend / API | **Hono** | Ligero y nativo de Workers; tiene middlewares (CORS, secure headers) y cliente RPC tipado (`hc`). |
| Validación | **Zod** | Los mismos esquemas validan el formulario (cliente) y la API (servidor). |
| ORM | **Drizzle ORM** + drizzle-kit | Tipado de punta a punta, soporte nativo de D1 y migraciones en SQL legible. |
| Base de datos | **Cloudflare D1** (SQLite) | Serverless; el plan gratuito alcanza para este volumen de sobra. |
| Multimedia | **Cloudflare R2** | Almacenamiento de objetos **sin costo de salida** (egress). |
| Caché | **Cloudflare KV** — *no se usa en el MVP* | Ver §13: con este tráfico no hace falta y añade invalidaciones. |
| Anti-bots | **Cloudflare Turnstile** | CAPTCHA gratuito e invisible para la mayoría de las personas. |
| Autenticación | **Better Auth** (plugins `admin`, `twoFactor`, `captcha`) | Sesiones en BD, roles, 2FA e integración con Turnstile. |
| Infraestructura | **Cloudflare Workers** (+ Static Assets) | Corre en el edge y el deploy es de un solo comando. |
| Editor | **Tiptap** | Editor visual con un esquema de nodos controlado. |
| Pruebas | **Vitest**, `@cloudflare/vitest-pool-workers`, **Playwright** | Unitarias, de integración con D1/R2 reales (Miniflare) y E2E. |
| Paquetes | **pnpm** (workspaces) | Monorepo rápido y estricto con las dependencias. |
| Arquitectura | **Monorepo + monolito modular** | Una app desplegable con el código separado por módulos de dominio. |

---

## 7. Arquitectura

### 7.1 Vista general

```
                         ┌──────────────────────────────────────────────┐
  Navegador              │            Cloudflare Worker (uno)            │
  (público / admin)      │                                              │
        │                │   hooks.server.ts                            │
        │  HTTPS         │     ├─ /api/*   ─────▶  Hono app             │
        └───────────────▶│     │                   ├─ /api/auth/*  → Better Auth
                         │     │                   └─ /api/admin/* → módulos (servicios)
                         │     ├─ /media/* ─────▶  Hono → R2 (lectura + caché HTTP)
                         │     └─ resto    ─────▶  SvelteKit (SSR)
                         │                           ├─ páginas públicas → servicios (directo)
                         │                           └─ /admin/*  → UI que consume /api/admin
                         │                                              │
                         │   Bindings:  DB (D1) · MEDIA (R2) · [CACHE (KV) opcional]
                         └──────────────────────────────────────────────┘
                                  │                │
                           ┌──────▼─────┐    ┌─────▼──────┐
                           │  D1 (SQL)  │    │ R2 (fotos) │
                           └────────────┘    └────────────┘
```

### 7.2 Cómo encajan SvelteKit y Hono

- **SvelteKit** es la aplicación: rutas públicas, rutas del panel y despliegue con `@sveltejs/adapter-cloudflare`, que genera un Worker con Static Assets.
- En **`hooks.server.ts`**, las peticiones a `/api/*` y `/media/*` se pasan a la **app de Hono** antes del ruteo de SvelteKit, junto con los bindings de `platform.env` y el contexto de ejecución.
- **Las páginas públicas no llaman a la API por HTTP.** Sus funciones `load` del servidor llaman **directo a la capa de servicios** (`packages/server`). Así no hay un salto de red extra y la API no se expone sin necesidad.
- **El panel usa la API de Hono** para leer y escribir, mediante el **cliente RPC tipado `hc`**. Los tipos de petición y respuesta se infieren de las rutas, sin duplicar definiciones.

### 7.3 Capas del monolito modular

Cada módulo de dominio (`posts`, `albums`, `media`, `social`, `settings`, `users`, `audit`) sigue la misma estructura:

```
modulo/
  routes      → Hono: HTTP, validación Zod de entrada, middleware de rol. Sin lógica de negocio.
  service     → reglas de negocio (publicar, generar slug, "último admin", registrar auditoría)
  repository  → acceso a datos con Drizzle. Único lugar con consultas SQL.
```

**Reglas de dependencia:**

- Las dependencias van en un solo sentido: `routes → service → repository → db`. Nunca al revés.
- Un módulo **no importa el repository de otro**. Si `posts` necesita saber si una imagen existe, llama al **service** de `media`.
- La auditoría la llaman los servicios, no las rutas. Así queda registrada aunque la acción venga de otro lado (por ejemplo, un script).
- Los servicios reciben sus dependencias (db, r2, usuario actual) como parámetros, no como variables globales. Esto se debe a que en Workers los bindings solo existen dentro de cada petición, y además facilita las pruebas.

### 7.4 Ciclo de vida de una petición en Workers

En Workers, `env` (D1, R2 y los secretos) solo está disponible **dentro de cada petición**. Por eso:

- El cliente de Drizzle y la instancia de Better Auth se **crean por petición** con una *factory* que recibe `env`.
- No se guarda estado de petición ni `env` en variables de módulo, porque cada instancia del Worker es efímera y no se comparte con las demás. La excepción es el router de Hono (rutas, middlewares y validadores, sin `env` ni datos de petición): se crea una vez por isolate y se reutiliza (ADR-0035).
- Las tareas que no deben bloquear la respuesta y cuyo fallo no compromete datos ni trazabilidad (por ejemplo, limpiezas) se lanzan con `ctx.waitUntil()`. La bitácora **no** es una de ellas: cada servicio guarda el cambio y su fila de `audit_log` en un mismo `db.batch` (ADR-0024).

---

## 8. Estructura del monorepo

```
fuerza-obradorista/
├── apps/
│   └── web/                      # SvelteKit: sitio público + /admin. Monta Hono en hooks.
│       ├── src/
│       │   ├── routes/
│       │   │   ├── (public)/     # /, /notas, /galeria, /aviso-de-privacidad
│       │   │   └── admin/        # panel (login, notas, galería, medios, redes, sitio, usuarios…)
│       │   ├── lib/
│       │   │   ├── components/   # componentes del sitio y del panel
│       │   │   ├── components/ui # componentes shadcn-svelte (generados, personalizados con la marca)
│       │   │   └── api-client    # cliente hc tipado para el panel
│       │   ├── hooks.server.ts   # delega /api y /media a Hono; protege /admin; headers de seguridad
│       │   └── app.css           # Tailwind v4 + tokens de marca
│       ├── static/               # favicon, logos, fuentes de la marca
│       ├── e2e/                  # pruebas Playwright
│       └── wrangler.jsonc        # bindings D1/R2, vars, compatibility_date, nodejs_compat
├── packages/
│   ├── db/                       # Drizzle: schema/, migrations/, factory del cliente, seed
│   ├── shared/                   # Zod schemas, tipos, constantes (roles, plataformas, estados, textos UI)
│   ├── server/                   # Hono app, middlewares, config de Better Auth, módulos de dominio
│   │   └── src/modules/{posts,albums,media,social,settings,users,audit}/
│   └── config/                   # tsconfig base, ESLint, Prettier compartidos
├── docs/
│   ├── brand/                    # logos (SVG), paleta HEX, tipografías, manual de identidad
│   ├── adr/                      # decisiones de arquitectura, una por archivo
│   └── guia-del-panel.md         # manual de uso para el equipo del partido
├── PROYECTO.md                   # este documento
├── database.sql                  # esquema de referencia
├── pnpm-workspace.yaml
└── package.json                  # scripts raíz: dev, build, lint, typecheck, test, db:*, deploy
```

**Por qué esta división:**

- `shared` no depende de nada del servidor, así que el panel puede importar los esquemas Zod en el navegador sin arrastrar código de servidor.
- `db` solo conoce Drizzle. `server` contiene toda la lógica de negocio. `web` se encarga de la presentación.
- No se usa Turborepo en el MVP: con 1 app y 4 paquetes bastan `pnpm -r` y `--filter`. Se puede agregar si los builds se vuelven lentos.

---

## 9. Modelo de datos

El esquema completo, con comentarios, está en **[`database.sql`](./database.sql)**. Se validó en SQLite: crea las 15 tablas y aplica las restricciones `CHECK` y las llaves foráneas.

### 9.1 Tablas

| Grupo | Tabla | Propósito |
|-------|-------|-----------|
| Auth | `user`, `session`, `account`, `verification` | Tablas base de Better Auth. `user.role` ∈ {admin, editor}; `banned` lo usa el plugin admin. |
| Auth | `two_factor` | Secretos TOTP y códigos de respaldo (plugin twoFactor). |
| Auth | `rate_limit` | Límite de intentos guardado en BD (en Workers no sirve la memoria). |
| Medios | `media` | Metadatos de cada imagen en R2: clave, miniatura, dimensiones, **texto alternativo** y crédito. |
| Notas | `category` | Noticia, Comunicado, Actualización (se cargan con el seed). |
| Notas | `post` | La nota: JSON de Tiptap y HTML saneado, estado, fechas, autor, SEO. |
| Notas | `post_slug_redirect` | Slugs anteriores → nota, para hacer 301 cuando cambia el slug. |
| Galería | `album`, `album_photo` | Álbumes y sus fotos (con orden y pie). |
| Redes | `social_link` | Plataforma (lista cerrada), URL (`https://` obligatorio), orden, visibilidad. |
| Sitio | `site_settings` | **Una sola fila** (`id = 1`) con columnas tipadas: hero, quiénes somos, contacto, privacidad, SEO. |
| Auditoría | `audit_log` | Solo se agregan filas: usuario, acción, entidad, resumen, metadatos JSON, IP. |

### 9.2 Relaciones principales

```
user ─┬─< session / account / two_factor
      ├─< post (author_id, updated_by)
      ├─< album (created_by, updated_by)
      ├─< media (uploaded_by)
      └─< audit_log

category ─< post >─ media (cover)
post ─< post_slug_redirect
album ─< album_photo >─ media
site_settings ─ media (hero, about, og por defecto)
```

### 9.3 Decisiones de modelado

- **IDs como TEXT (UUID v7)** generados en la app. Son ordenables por tiempo y no revelan cuántos registros hay, cosa que sí hacen los autoincrementales.
- **Fechas como INTEGER en milisegundos Unix** (Drizzle `timestamp_ms`). Se muestran en `America/Mexico_City`.
- **Enums con `CHECK`** en SQL, duplicados como `z.enum` en `shared`. La BD es la última línea de defensa.
- **`content_json` + `content_html`:** el JSON se edita; el HTML se genera y sanea en el servidor **al guardar**, no en cada visita, para que el sitio público solo tenga que imprimirlo.
- **`site_settings` como fila única tipada** en lugar de una tabla clave/valor: se valida con Zod y no hay que convertir tipos.
- **Uso de imágenes:** las portadas usan FK con `ON DELETE SET NULL`. Antes de borrar una imagen, el servicio de `media` revisa **dónde se usa** (portadas, álbumes, hero y dentro del cuerpo de las notas, buscando su ID en `content_json`). Si está en uso, rechaza el borrado y muestra la lista de usos.
- **Borrado:** las notas y álbumes se **archivan** (borrado lógico mediante el estado). Solo un admin puede borrarlos de forma definitiva, siempre con confirmación y registro en la bitácora.
- **Fuente de verdad:** el esquema de Drizzle en `packages/db`. `database.sql` es la referencia de diseño y debe mantenerse igual. Las tablas de auth se comparan contra lo que genera `@better-auth/cli generate`.

### 9.4 Migraciones

1. Se cambia el esquema en `packages/db/src/schema`.
2. `drizzle-kit generate` crea el SQL de la migración, que **se revisa en el PR**.
3. Se aplica en local, luego en preview y al final en producción con `wrangler d1 migrations apply`.
4. **Nunca se edita una migración ya aplicada.** Los cambios destructivos (renombrar o borrar columnas) se hacen en dos pasos: primero se agrega lo nuevo y se migran los datos; después se borra lo viejo.

---

## 10. API (Hono)

Base: `/api`. Todo es JSON, salvo la subida de imágenes, que usa `multipart/form-data`.

### 10.1 Endpoints

| Método y ruta | Rol | Descripción |
|---------------|-----|-------------|
| `* /api/auth/*` | — | Better Auth: login, logout, sesión, 2FA y cuenta propia. Los endpoints del plugin admin (`/api/auth/admin/*`) y el registro están bloqueados por HTTP ([ADR-0015](./docs/adr/0015-usuarios-por-api-propia-sobre-better-auth.md)). |
| `GET · POST /api/admin/users` | admin | Listar / crear usuario con contraseña temporal. |
| `PUT /api/admin/users/:id/role` · `POST /api/admin/users/:id/{ban,unban,password}` | admin | Cambiar rol, bloquear, desbloquear y restablecer contraseña, con las reglas de §3 y auditoría. |
| `GET /api/admin/posts` | editor+ | Listado con `q`, `status`, `category`, `page`, `pageSize`. |
| `POST /api/admin/posts` | editor+ | Crear borrador. |
| `GET · PATCH /api/admin/posts/:id` | editor+ | Leer / actualizar. |
| `DELETE /api/admin/posts/:id` | admin | Borrado definitivo. |
| `POST /api/admin/posts/:id/{publish,unpublish,archive,restore}` | editor+ | Cambios de estado. |
| `GET · POST /api/admin/albums` | editor+ | Listar / crear. |
| `GET · PATCH /api/admin/albums/:id` · `DELETE` (admin) | editor+ | CRUD de álbum. |
| `POST /api/admin/albums/:id/photos` | editor+ | Agregar fotos (IDs de media). |
| `PATCH /api/admin/albums/:id/photos/order` | editor+ | Reordenar. |
| `PATCH · DELETE /api/admin/albums/:id/photos/:mediaId` | editor+ | Pie de foto / quitar del álbum. |
| `GET · POST /api/admin/media` | editor+ | Biblioteca / subir imagen con su miniatura. |
| `GET /api/admin/media/:id/usage` | editor+ | Dónde se usa la imagen. |
| `PATCH /api/admin/media/:id` · `DELETE` (admin) | editor+ | Texto alternativo y crédito / borrar (responde 409 si está en uso). |
| `GET · POST · PATCH · DELETE /api/admin/social-links[/:id]` | admin | CRUD de redes. |
| `PUT /api/admin/social-links/order` | admin | Reordenar. |
| `GET · PUT /api/admin/settings` | admin | Datos del sitio. |
| `GET /api/admin/categories` (editor+) · `PATCH /api/admin/categories/:id` | admin | Categorías fijas (D-A9): listar y renombrar. |
| `GET /api/admin/audit-log` | admin | Bitácora paginada con filtros. |
| `GET /media/:key` | público | Sirve la imagen desde R2 con `Cache-Control: public, max-age=31536000, immutable`. |

### 10.2 Convenciones

- **Validación:** toda entrada (params, query, body) pasa por un esquema Zod con `@hono/zod-validator`. No hay excepciones.
- **Errores:** forma única `{ error: { code, message, details? } }`. El `code` es estable y legible por máquina (`VALIDATION_ERROR`, `NOT_FOUND`, `FORBIDDEN`, `CONFLICT`, `MEDIA_IN_USE`, `LAST_ADMIN`…). El `message` está en español y se puede mostrar al usuario. En producción nunca se exponen trazas. Excepción: `/api/auth/*` responde con el formato de Better Auth y el panel traduce sus códigos al español ([ADR-0017](./docs/adr/0017-formato-de-error-de-auth.md)).
- **Códigos HTTP:** 200/201/204 · 400 (validación) · 401 (sin sesión) · 403 (sin permiso) · 404 · 409 (conflicto: slug duplicado, imagen en uso, último admin) · 413 (archivo muy grande) · 415 (tipo no permitido) · 429 (límite de intentos).
- **Paginación:** `page` y `pageSize` (máximo 50). La respuesta trae `{ items, page, pageSize, total }`.
- **Concurrencia:** `PATCH` acepta `updatedAt` del cliente. Si no coincide con la BD, responde 409 ("Otra persona modificó esta nota") para que dos editores no se pisen.
- **Middleware común:** request-id, logging estructurado, `secureHeaders`, sesión (Better Auth), `requireRole('editor' | 'admin')` y manejo central de errores.

---

## 11. Autenticación, autorización y Turnstile

### 11.1 Better Auth

- **Método:** correo y contraseña, con **registro público desactivado**.
- **Plugins:**
  - `admin`: roles, crear usuarios, bloquear, listar usuarios y restablecer contraseñas.
  - `twoFactor`: TOTP con app autenticadora y códigos de respaldo.
  - `captcha`: Turnstile en login y en el resto de endpoints sensibles.
- **Sesiones:** guardadas en D1, en una cookie `HttpOnly`, `Secure` y `SameSite=Lax`. Duran 7 días, con renovación deslizante, y se puede **cerrar sesión en todos los dispositivos**.
- **Contraseñas:** mínimo 12 caracteres. Se recomienda usar frases de contraseña. El hash lo maneja Better Auth (scrypt).
- **Límite de intentos:** el de Better Auth, guardado en la tabla `rate_limit`, más **Rate Limiting de Cloudflare** sobre `/api/auth/*` cuando haya dominio.
- **Sin dominio no hay correo:** en el MVP no se envían correos. El admin crea cada cuenta con una contraseña temporal y la comunica por un canal seguro. El usuario la **cambia en su primer inicio de sesión**. Cuando haya dominio se agregan invitaciones y "olvidé mi contraseña" por correo (§22).
- **Primer admin:** se crea con un script (`pnpm db:seed-admin`) que usa la API de Better Auth, para que el hash sea correcto.

### 11.2 Autorización: tres capas

1. **`hooks.server.ts`:** si alguien entra a `/admin/*` sin sesión, se le redirige a `/admin/login`. Esto es solo comodidad, **no es la barrera de seguridad**.
2. **Middleware de Hono `requireRole`:** cada endpoint `/api/admin/*` declara el rol mínimo. **Esta es la barrera real.**
3. **Servicios:** las reglas de negocio, como "último admin" o "no puedes cambiar tu propio rol".

La UI oculta los botones a los que el usuario no tiene acceso, pero la seguridad no depende de eso.

### 11.3 Turnstile

| Dónde | En el MVP |
|-------|-----------|
| Login (`/admin/login`) | ✅ Widget visible (modo *managed*) |
| Cambio de contraseña / 2FA | ✅ Mediante el plugin `captcha` |
| Formularios públicos | — No hay formularios públicos en el MVP. Si se agregan, por ejemplo contacto, llevan Turnstile desde el inicio. |

- **La verificación se hace en el servidor** contra `siteverify`. Un token del cliente sin verificar no vale nada.
- Hay claves de prueba de Turnstile para desarrollo local y E2E. Las reales van como secretos de Wrangler.

---

## 12. Gestión de imágenes (R2)

### 12.1 Flujo de subida

```
Admin elige foto(s)
   │
   ▼ (navegador)
1. Valida tipo (JPEG/PNG/WebP/HEIC si el navegador lo decodifica) y tamaño original (≤ 25 MB)
2. Redimensiona a máx. 1920 px de lado largo y re-codifica a WebP (calidad ~0.82)
   - Si el navegador no puede codificar WebP → JPEG
   - El re-codificado elimina los metadatos EXIF (incluido el GPS) → privacidad
3. Genera miniatura de ~400 px
4. Lee ancho/alto
   │
   ▼ POST /api/admin/media (multipart: imagen + miniatura + metadatos)
5. Servidor: valida sesión/rol, tamaño (≤ 5 MB final), MIME y **firma de bytes (magic bytes)**
6. Genera clave: media/AAAA/MM/<uuid>.webp y media/AAAA/MM/<uuid>_thumb.webp
7. Guarda ambos objetos en R2 → inserta fila en `media` → registra auditoría
8. Si falla la BD, borra los objetos de R2 (no dejar huérfanos)
```

- Las subidas múltiples de álbumes van de **3 en 3 en paralelo**, con barra de progreso por foto y reintento individual.
- El **texto alternativo** es obligatorio antes de publicar una nota o álbum que use la imagen. Al subir se sugiere a partir del nombre del archivo, pero el editor debe confirmarlo.

### 12.2 Cómo se sirven las imágenes

- **Mientras no haya dominio:** se sirven desde el Worker en la ruta `/media/*`, leyendo de R2 por binding. **No se usan las URLs públicas `r2.dev`**, porque tienen límite de tasa y Cloudflare no las recomienda para producción.
- **Con dominio:** el bucket se conecta a un subdominio, por ejemplo `media.<dominio>`, y la caché de Cloudflare sirve directo sin pasar por el Worker. Las URLs se generan con una función central (`mediaUrl(key)`), así que el cambio es una sola línea de configuración.
- Las claves son **inmutables**: una imagen nueva siempre tiene una clave nueva, así que se puede cachear "para siempre".
- Para imágenes responsivas, `srcset` usa la miniatura (400w) y la imagen completa (1920w). `width` y `height` siempre van declarados para evitar saltos de diseño (CLS).

---

## 13. Caché y rendimiento

### 13.1 Decisión del MVP: **sin KV**

- Con el tráfico esperado de un sitio institucional, D1 responde en pocos milisegundos y sobra capacidad.
- KV obliga a invalidar al guardar y tiene consistencia eventual (hasta unos 60 s), lo que generaría casos de "publiqué y no aparece".
- **La Cache API de Workers no funciona en `*.workers.dev`**, así que antes de tener dominio no hay caché de edge que configurar.

### 13.2 Estrategia por etapa

| Etapa | Estrategia |
|-------|-----------|
| MVP (`workers.dev`) | SSR en cada visita, directo de D1. Consultas con índices (ver `database.sql`). Imágenes con `immutable`. |
| Con dominio | Páginas públicas con `Cache-Control: public, s-maxage=60, stale-while-revalidate=300`: un cambio tarda como máximo unos 60 s en verse y el origen recibe poca carga. El panel y la API nunca se cachean (`private, no-store`). |
| Si se necesita (tráfico alto, p. ej. en campaña) | Se agrega KV para los datos que salen en todas las páginas (configuración del sitio y redes) y se invalida al guardar. El código ya lo permite: los servicios leen esos datos a través de una pequeña interfaz de caché cuya implementación inicial no cachea nada. |

### 13.3 Metas de rendimiento

- **LCP < 2.5 s** en 4G móvil, **CLS < 0.1**, **INP < 200 ms**.
- La imagen del hero se carga con `fetchpriority="high"` y precarga; el resto, con `loading="lazy"`.
- Las tipografías de la marca se sirven desde el propio sitio en **WOFF2**, solo con los caracteres en español, con `font-display: swap` y precarga de la principal.
- Las páginas públicas llevan **el mínimo de JavaScript**. Tiptap y el código del panel solo se cargan en `/admin`.

---

## 14. Seguridad

Un portal político es un objetivo de **vandalismo digital** (desfiguración del sitio, publicaciones falsas) y de bots. Medidas:

| Tema | Medida |
|------|--------|
| Cuentas | 2FA obligatorio para admins, contraseñas de ≥ 12 caracteres, límite de intentos, Turnstile, sin registro público, bloqueo de cuentas. |
| Sesiones | Cookies `HttpOnly` + `Secure` + `SameSite=Lax`, *trusted origins* de Better Auth (protección CSRF), cierre de sesión global. |
| XSS | El cliente nunca envía HTML. El JSON de Tiptap se **valida con Zod contra una lista cerrada de nodos y marcas**, y el HTML se genera en el servidor, así que es seguro por construcción. Los enlaces solo aceptan `https:`, `http:` y `mailto:`. Los textos simples se escapan siempre. |
| Cabeceras | **CSP** estricta (con la opción `kit.csp` de SvelteKit). Se permiten solo: `challenges.cloudflare.com` para Turnstile; el origen de medios; y, para los embeds, `frame-src` con `www.youtube-nocookie.com`, `www.facebook.com`, `www.instagram.com`, `www.tiktok.com` y `platform.twitter.com`, `script-src` con `platform.twitter.com` e `img-src` con `i.ytimg.com`. La CSP del sitio público y la del panel se definen por separado. Además: HSTS, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `frame-ancestors 'none'` y `Permissions-Policy` restrictiva. |
| Subidas | Lista cerrada de MIME, verificación de magic bytes, límite de tamaño, claves generadas por el servidor (nunca el nombre del usuario) y nada de SVG subido por usuarios, porque puede contener scripts. |
| SQL | Solo consultas parametrizadas vía Drizzle, sin concatenar SQL. |
| Secretos | `wrangler secret` para `BETTER_AUTH_SECRET` y `TURNSTILE_SECRET_KEY`. Nunca en el repo; `.dev.vars` está en `.gitignore`. |
| Auditoría | Cada acción del panel, cada login fallido y cada cambio de rol se registran con usuario, IP y hora. |
| Errores | Al usuario se le dan mensajes genéricos; el detalle va al log del servidor con un request-id para rastrearlo. |
| Dependencias | `pnpm audit` en CI, Renovate o Dependabot, y versiones fijadas con lockfile. |
| Mínimo privilegio | Los editores no pueden borrar ni tocar la configuración. El token de Cloudflare en CI solo tiene permisos de deploy. |

---

## 15. SEO, compartir en redes y accesibilidad

### 15.1 SEO y vista previa al compartir

- **Metadatos por página:** `<title>`, `description`, `canonical`, Open Graph (`og:title`, `og:description`, `og:image` de **1200 × 630** recortada de la portada, `og:type=article`, `article:published_time`) y Twitter Card `summary_large_image`.
- Si la nota no tiene SEO propio, se usa título → resumen → portada. Si tampoco hay portada, se usa la **imagen OG por defecto** de `site_settings`.
- **Datos estructurados (JSON-LD):** `NewsArticle` en las notas; `PoliticalParty` / `Organization` en la landing, con logo y redes (`sameAs`).
- Sitemap dinámico, RSS, URLs limpias en español (`/notas/…`, `/galeria/…`) y redirecciones 301 cuando cambia un slug.
- ⚠️ **Mientras el sitio esté en `workers.dev`:** se agrega `X-Robots-Tag: noindex` y `robots.txt` con `Disallow: /`, para que Google no indexe un dominio temporal. Se quita el día que se conecte el dominio, y ese paso está en la checklist de lanzamiento.
- **Verificación:** probar cada plantilla con el depurador de compartidos de Facebook, el validador de X y una vista previa real en WhatsApp.

### 15.2 Accesibilidad (meta: WCAG 2.2 AA)

- **Contraste:** se verifica la paleta oficial de la marca contra AA (4.5:1 en texto). Si un color de marca no cumple sobre blanco, se define una variante solo para texto.
- Todo funciona con teclado (visor de galería, menús, diálogos), con foco visible y un enlace "Saltar al contenido".
- Texto alternativo obligatorio en las imágenes, HTML semántico (un solo `h1`, jerarquía de títulos correcta, `nav`, `main`, `footer`), etiquetas en todos los campos y errores asociados a su campo.
- Se respeta `prefers-reduced-motion`.
- Los componentes de shadcn-svelte (basados en Bits UI) ya traen roles ARIA correctos. No se reemplazan con versiones hechas a mano sin una razón.

### 15.3 Identidad visual

El partido **ya tiene manual de marca, logos y tipografías**. Para empezar se necesita:

- [ ] Logo en **SVG** (versión principal, monocromática y para fondo oscuro) y el isotipo para el favicon.
- [ ] Paleta oficial en **HEX** (primarios, secundarios y neutros).
- [ ] Tipografías oficiales con **licencia de uso web** (o su equivalente libre en Google Fonts).
- [ ] Manual de identidad (PDF), si existe: zona de protección del logo y usos prohibidos.
- [ ] Fotos institucionales de alta resolución para el hero y "Quiénes somos".

Todo se guarda en `docs/brand/` y se convierte en **tokens de Tailwind (`@theme`)** y en las **variables CSS de shadcn-svelte**. Ningún color se escribe a mano en los componentes.

---

## 16. Buenas prácticas de desarrollo

### 16.1 Código

- **TypeScript estricto** (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`). Nada de `any`; si algo no se conoce, se usa `unknown` y se valida con Zod.
- **Una sola fuente de verdad para los tipos:** esquema Drizzle → tipos de fila; esquemas Zod en `shared` → tipos de entrada; rutas Hono → tipos del cliente `hc`. No se escriben tipos a mano si se pueden inferir.
- **Svelte 5 con runes** (`$state`, `$derived`, `$props`). No se usa la sintaxis antigua.
- **Nombres:** el código va en inglés (variables, tablas, endpoints) y los textos de la UI y las URLs públicas en español.
- Funciones pequeñas; la lógica de negocio solo vive en los **servicios**.
- **Lint y formato:** ESLint (flat config, con `eslint-plugin-svelte`), Prettier (con los plugins de Svelte y Tailwind) y `svelte-check`, ejecutados en *pre-commit* (lefthook + lint-staged) y en CI.

### 16.2 Pruebas

| Nivel | Herramienta | Qué se prueba |
|-------|-------------|---------------|
| Unitarias | Vitest | **Reconocimiento de URLs de embeds** (válidas e inválidas por plataforma), generación de slugs, validación del JSON de Tiptap, render a HTML, reglas de servicios (último admin, transiciones de estado). |
| Integración | Vitest + `@cloudflare/vitest-pool-workers` | Endpoints de Hono contra **D1 y R2 reales en Miniflare**: permisos por rol, validación, 409. |
| E2E | Playwright | Flujos críticos: login (con la clave de prueba de Turnstile), crear y publicar una nota con portada, verla en público, crear un álbum, editar redes, impedir que un editor borre. |
| Calidad | Lighthouse CI + axe | Rendimiento y accesibilidad en `/` y `/notas/[slug]`. |

**Regla:** todo endpoint nuevo trae una prueba de permisos (qué pasa sin sesión, como editor y como admin).

### 16.3 Git y flujo de trabajo

- Ramas: `main` (siempre desplegable) y `feat/…`, `fix/…`, `chore/…`. Los cambios entran por PR, aunque se trabaje solo, porque así queda el historial y se ejecuta CI.
- Mensajes en formato **Conventional Commits** (`feat(posts): publicar nota`).
- Cada PR lleva una descripción breve, capturas si cambia la UI y la migración revisada si toca la BD.
- **Decisiones importantes** se registran como ADR en `docs/adr/` (contexto → decisión → consecuencias).

### 16.4 CI/CD (GitHub Actions)

```
PR:   install → lint → typecheck → test (unit + integración) → build → deploy preview (wrangler versions upload) → E2E contra preview
main: lo mismo → migraciones D1 producción → deploy producción → smoke test
```

### 16.5 Observabilidad

- **Workers Logs** activados (`observability` en `wrangler.jsonc`), con logs JSON estructurados que incluyen `requestId`, ruta, estado, duración y `userId` si hay sesión. **Nunca se registran contraseñas, tokens ni cookies.**
- Alertas básicas de Cloudflare ante errores 5xx. Sentry queda como opción posterior al MVP.

---

## 17. Registro de decisiones

### 17.1 Decididas por ti

| ID | Decisión |
|----|----------|
| D-1 | **Una sola app SvelteKit** (público + `/admin`) en **un Worker**. Hono va montado en `/api/*`. Es un monorepo con paquetes `db`, `shared`, `server` y `config`. |
| D-2 | El MVP tiene **4 tipos de contenido**: notas, galería, redes sociales y datos del sitio. |
| D-3 | **Roles admin y editor**, sin registro público; el admin crea las cuentas. |
| D-4 | **Editor visual Tiptap**: se guarda JSON y se genera HTML en el servidor. |
| D-5 | Estructura pública: `/`, `/notas`, `/notas/[slug]`, `/galeria`, `/galeria/[slug]`. |
| D-6 | **Compresión de imágenes en el navegador** (WebP, máximo 1920 px y miniatura de 400 px) y guardado en R2. |
| D-7 | El MVP se publica en **`*.workers.dev`**; el dominio se compra al terminarlo. |
| D-8 | Se usa la **identidad visual oficial** del partido. |
| D-9 | **Solo español**. |

### 17.2 Propuestas por mí y confirmadas por ti (26/11/2026)

| ID | Decisión |
|----|----------|
| D-A1 | El **editor publica directamente**, sin aprobación de un admin. |
| D-A2 | **Sin KV en el MVP** (§13). Se agrega si el tráfico lo justifica. |
| D-A3 | **2FA obligatorio para admins** y opcional para editores. |
| D-A4 | **Sin correo en el MVP**: el admin crea las cuentas con contraseña temporal y el usuario la cambia en su primer inicio de sesión. |
| D-A5 | Turnstile **en el login y los endpoints de auth**. Cualquier formulario público futuro lo lleva desde el inicio. |
| D-A6 | **Embeds de redes incluidos en el MVP:** YouTube, X, Facebook, Instagram y TikTok. Se guardan como `{ provider, id, url }` y se muestran con fachada de "clic para cargar" (§5.4). |
| D-A7 | **Notas destacadas:** una casilla `is_featured`. La landing muestra la destacada más reciente en grande y debajo las 6 más recientes. |
| D-A8 | **Plan Workers Paid (5 USD/mes) para producción** (§19). Se desarrolla en el plan gratuito. |
| D-A9 | Las categorías son **fijas** (las 3 del seed). El admin puede renombrarlas, pero no hay pantalla compleja de gestión. |

---

## 18. Entornos, despliegue y respaldos

### 18.1 Entornos

| Entorno | Dónde | Datos |
|---------|-------|-------|
| **Local** | `pnpm dev` (Vite + *platform proxy* de Wrangler, que emula D1, R2 y los secretos) | D1 y R2 locales (Miniflare) con datos de prueba (`pnpm db:seed`). |
| **Preview / staging** | Worker separado, por ejemplo `fuerza-obradorista-staging.<cuenta>.workers.dev` | **Su propia D1 y su propio bucket R2.** Nunca comparte datos con producción. |
| **Producción** | `fuerza-obradorista.<cuenta>.workers.dev` y luego el dominio propio | D1 y R2 de producción. |

**Configuración (`wrangler.jsonc`, una sección por entorno):**

- Bindings: `DB` (D1), `MEDIA` (R2).
- Vars: `PUBLIC_SITE_URL`, `BETTER_AUTH_URL`, `TURNSTILE_SITE_KEY`, `MEDIA_BASE_URL`.
- Secretos: `BETTER_AUTH_SECRET`, `TURNSTILE_SECRET_KEY`.
- `compatibility_date` fijo y `compatibility_flags: ["nodejs_compat"]`.
- La D1 se crea con *location hint* de Norteamérica, la más cercana a México.

### 18.2 Respaldos y recuperación

- **D1 Time Travel:** restauración a cualquier minuto de los últimos **30 días** en el plan pagado (7 días en el gratuito).
- **Exportación semanal** con `wrangler d1 export` desde un workflow programado de GitHub Actions. Se guarda fuera de Cloudflare, cifrada.
- **R2:** copia periódica del bucket con `rclone` a otro almacenamiento. Las imágenes son inmutables, así que la copia es incremental.
- **Procedimiento de restauración documentado y ensayado una vez antes del lanzamiento.**

### 18.3 Checklist de lanzamiento (cuando haya dominio)

1. Comprar el dominio, agregarlo a Cloudflare y conectar el Worker como *custom domain*.
2. Actualizar `PUBLIC_SITE_URL`, `BETTER_AUTH_URL` y *trusted origins*.
3. Conectar R2 a `media.<dominio>` y cambiar `MEDIA_BASE_URL`.
4. **Quitar `noindex` y el `Disallow: /`.** Enviar el sitemap a Google Search Console.
5. Activar `Cache-Control` en las páginas públicas (§13), Rate Limiting en `/api/auth/*` y reglas WAF básicas.
6. Configurar correo (SPF, DKIM y DMARC) para invitaciones y recuperación de contraseña.
7. Volver a probar las vistas previas en redes con el dominio final.

---

## 19. Costos estimados

| Servicio | Plan gratuito | Uso esperado | Costo |
|----------|---------------|--------------|-------|
| Workers | 100 000 peticiones/día, **10 ms de CPU por petición** | Bajo-medio | Gratis / **5 USD/mes recomendado** |
| D1 | 5 GB, 5 M de lecturas de filas/día, 100 k escrituras/día | Muy por debajo | Gratis |
| R2 | 10 GB de almacenamiento, **egress gratis** | Miles de fotos WebP de ~300 KB ≈ 1–3 GB | Gratis |
| Turnstile | Ilimitado | — | Gratis |
| Dominio `.mx` | — | — | ~300–600 MXN/año |

**Por qué se recomienda el plan pagado (D-A8):** el hash de contraseñas (scrypt) de Better Auth y el SSR de algunas páginas pueden pasar de los **10 ms de CPU** del plan gratuito, y eso provoca errores 1102 en el login. El plan de 5 USD/mes da 30 s de CPU por petición, 10 M de peticiones al mes y 30 días de Time Travel en D1. Desarrollar en el plan gratuito está bien; para producción conviene el pagado.

---

## 20. Roadmap por fases

Cada fase termina con algo desplegado en preview.

| Fase | Entregable | Incluye |
|------|-----------|---------|
| **0. Fundaciones** | Repo listo y "hola mundo" desplegado | Monorepo pnpm, configs compartidas (TS, ESLint, Prettier), SvelteKit + adapter Cloudflare, Hono montado en hooks, Tailwind v4 + shadcn-svelte con **tokens de la marca**, `wrangler.jsonc` con D1/R2 de staging, CI básica. |
| **1. Datos y acceso** | Login funcional con roles | Esquema Drizzle equivalente a `database.sql`, migraciones, seed, Better Auth (admin, twoFactor, captcha/Turnstile), protección de `/admin`, `requireRole`, script del primer admin, gestión de usuarios y bitácora (escritura). |
| **2. Medios** | Biblioteca de imágenes | Compresión en el navegador, subida con validación, `/media/*`, biblioteca con texto alternativo y crédito, "dónde se usa" y borrado seguro. |
| **3. Notas** | CRUD completo de notas | Editor Tiptap con lista cerrada de nodos, **nodo de embeds con validación de URL por plataforma y fachada de "clic para cargar"**, render y saneado en el servidor, estados y transiciones, slugs y redirecciones, vista previa, control de concurrencia, respaldo local del borrador. |
| **4. Galería, redes y sitio** | Panel completo | Álbumes (subida múltiple, orden, pies), redes (CRUD + orden), configuración del sitio y aviso de privacidad, pantalla de bitácora. |
| **5. Sitio público** | Sitio navegable | Landing, `/notas`, `/notas/[slug]`, `/galeria`, `/galeria/[slug]`, aviso de privacidad, 404, Open Graph y JSON-LD, sitemap, RSS, botones para compartir, `noindex` temporal. |
| **6. Endurecimiento** | **MVP terminado** (§2.3) | CSP y cabeceras, auditoría de accesibilidad (axe y teclado), Lighthouse ≥ 90, E2E de flujos críticos, respaldos y ensayo de restauración, guía del panel para el equipo, carga del contenido inicial real. |

**Antes de la Fase 0 se necesita:** cuenta de Cloudflare, los activos de marca (§15.3), los textos iniciales ("Quiénes somos", contacto, aviso de privacidad del área jurídica) y la lista de redes oficiales.

---

## 21. Riesgos y mitigaciones

| Riesgo | Impacto | Mitigación |
|--------|---------|------------|
| Robo de una cuenta del panel → publicación falsa o desfiguración del sitio | **Alto** (reputacional) | 2FA para admins, Turnstile, límite de intentos, bitácora, mínimo privilegio para editores, cierre de sesión global, Time Travel para revertir. |
| Exceder la CPU del plan gratuito en el login | Medio | Plan Workers Paid en producción (D-A8). |
| Safari u otros navegadores no codifican WebP en canvas | Bajo | Detectarlo y usar JPEG; el servidor acepta ambos. |
| Google indexa el dominio temporal `workers.dev` | Medio (SEO) | `noindex` y `Disallow` hasta tener dominio, como paso de la checklist. |
| Los editores suben fotos con datos de ubicación (EXIF/GPS) | Medio (privacidad y seguridad de las personas) | El re-codificado en el navegador elimina los metadatos. |
| Una red social cambia su formato de URL o de embed, o se borra la publicación insertada | Bajo | Los patrones de URL están en un solo módulo con pruebas; la tarjeta siempre lleva el enlace a la publicación original. |
| Los embeds hacen lenta la nota o rastrean al visitante | Medio | Fachada de "clic para cargar": no se carga nada de terceros hasta que el visitante lo pide (§5.4). |
| Dos personas editan la misma nota | Bajo | Control de concurrencia con `updatedAt` (409). |
| Pérdida de texto al redactar | Medio | Respaldo local automático y aviso al salir sin guardar. |
| Picos de tráfico en campaña o por noticias virales | Medio | SSR en el edge, imágenes cacheadas, `s-maxage` con dominio y KV si hace falta (§13.2). |
| Reglas legales (privacidad, transparencia, propaganda electoral y veda) | Alto, pero fuera del alcance técnico | **Validar con el área jurídica del partido** el aviso de privacidad y el contenido publicado en periodos electorales. El sistema facilita archivar contenido de forma masiva si hace falta. |
| Cambios de API en Better Auth, Svelte o shadcn-svelte | Bajo | Versiones fijadas, Renovate con PRs revisados y pruebas de integración. |

---

## 22. Después del MVP

Por prioridad sugerida:

1. **Dominio propio** y su checklist de lanzamiento (§18.3).
2. **Correo transaccional:** invitaciones de usuarios y "olvidé mi contraseña".
3. **Publicación programada:** `status = scheduled` y un Cron Trigger cada 5 minutos.
4. **Historial de versiones de notas:** tabla `post_revision` para ver y restaurar versiones anteriores.
5. **Buscador público** con FTS5 de SQLite en D1.
6. **Agenda / eventos:** tabla `event` y sección en la landing.
7. **Formulario de contacto o afiliación**, con Turnstile, aviso de privacidad y consentimiento explícito.
8. **Videoteca:** una sección `/videos` que reúna los videos insertados en las notas (los embeds ya están en el MVP).
9. **Newsletter** y **analítica respetuosa de la privacidad** (Cloudflare Web Analytics, sin cookies).
10. KV o caché avanzada si el tráfico lo justifica.

---

*Fin del documento. Todas las decisiones están confirmadas: este documento es la base para empezar la Fase 0.*
