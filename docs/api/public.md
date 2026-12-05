# Lectura pública

`createPublicReader(deps)` compone servicios para los `load` del servidor de
SvelteKit. No realiza peticiones HTTP ni requiere sesión. Cada lector recibe
`Deps` (`db`, `media`, `env`, `now`, `ctx`) y `readCache` por parámetro; no conserva
estado global. Importación disponible con los exports actuales del paquete:

```ts
import { createDb } from '@fo/db';
import {
  createNoopReadCache,
  createPublicReader,
} from '@fo/server/public/index';

const reader = createPublicReader({
  db: createDb(platform.env.DB),
  media: platform.env.MEDIA,
  env: platform.env,
  now: () => new Date(),
  ctx: platform.ctx,
  readCache: createNoopReadCache(),
});

const home = await reader.getHome();
const page = await reader.listPublishedPosts({
  page: 2,
  categorySlug: 'noticias',
});
```

Solo los repositorios `public-*` acceden a los datos de cada módulo. Notas y
álbumes exigen `status = 'published'`, también al resolver slugs anteriores,
fotos, sitemap y RSS. Las redes exigen `is_visible = 1`. Los servicios de medios
se consumen mediante `getMediaByIds`, sin importar su repositorio.

## Firmas

Los nombres de DTO y esquemas provienen de `@fo/shared/schemas/public`.
`PaginatedResponse<T>` proviene de `@fo/shared/pagination`.

| Método del lector                 | Resultado (`Promise<…>`)                | Reglas                                                                                                                                                                                                                                         |
| --------------------------------- | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `getHome()`                       | `PublicHome`                            | `settings`, `featuredPost`, `recentPosts`, `latestAlbums`, `socialLinks`. Destacada publicada más reciente o `null`, 6 notas recientes y 6 álbumes recientes como máximo. Las recientes incluyen la destacada cuando está entre las últimas 6. |
| `listCategories()`                | `PublicCategory[]`                      | Todas las categorías con nombre vigente, por `sortOrder` ascendente y desempate por ID; solo `slug` y `name`.                                                                                                                                  |
| `listPublishedPosts(input = {})`  | `PaginatedResponse<PublicPostSummary>`  | `{ page?: number \| string, categorySlug?: string }`; página 1 por defecto, 12 notas, filtro por slug de categoría aplicado también a `total`.                                                                                                 |
| `getPostBySlug(slug)`             | `PublicPostResult`                      | `{ kind: 'post', post, related }`, `{ kind: 'redirect', slug }` o `null`. Relacionadas de la misma categoría, excluyendo la actual, hasta 3.                                                                                                   |
| `listPublishedAlbums(input = {})` | `PaginatedResponse<PublicAlbumSummary>` | `{ page?: number \| string }`; página 1 por defecto, 12 álbumes.                                                                                                                                                                               |
| `getAlbumBySlug(slug)`            | `PublicAlbum \| null`                   | Fotos por `sortOrder` ascendente, desempate por ID de medio.                                                                                                                                                                                   |
| `getSiteSettings()`               | `PublicSiteSettings`                    | Singleton público y URLs de medios resueltas. Si falta la fila sembrada por la migración, lanza un error operativo.                                                                                                                            |
| `getPrivacyNotice()`              | `PublicPrivacyNotice`                   | `{ contentHtml, updatedAt }`, obtenido a través de la lectura de ajustes.                                                                                                                                                                      |
| `listVisibleSocialLinks()`        | `PublicSocialLink[]`                    | Por `sortOrder` ascendente; desempate por ID.                                                                                                                                                                                                  |
| `listSitemapEntries()`            | `SitemapEntry[]`                        | `{ url, lastmod }`; `/`, `/notas`, `/galeria`, `/aviso-de-privacidad` y todas las notas/álbumes publicados, sin límite de páginas.                                                                                                             |
| `listRssItems()`                  | `RssItem[]`                             | Las últimas 20 notas publicadas: `url`, `title`, `description` (resumen), `publishedAt`, `updatedAt`.                                                                                                                                          |

Listados de contenido, destacadas, relacionadas y RSS se ordenan por
`publishedAt DESC`; el desempate es por ID descendente. Páginas posteriores a la
última o categorías inexistentes devuelven `items: []`, conservando el total
filtrado. No se exponen borradores ni archivados, aunque conserven una fecha de
publicación o un slug anterior.

Las entradas pasan por Zod: `publicPageQuerySchema`, `publicPostsQuerySchema` y
`publicSlugSchema`. Una página debe ser un entero positivo (también se acepta su
representación de texto). Los slugs admiten letras minúsculas ASCII, números y
guiones internos, con longitud máxima de 200. Una entrada inválida rechaza la
promesa con `ZodError`; el consumidor decide su respuesta de página.

## DTOs

Los objetos públicos tienen esquemas Zod con campos explícitos. No incluyen JSON
del editor (`contentJson`, `aboutContentJson`, `privacyContentJson`), autor,
creador, último editor, uploader ni claves de almacenamiento. Las fechas se
serializan con `isoDate`: ISO 8601 UTC con milisegundos.

| DTO / esquema                                       | Campos                                                                                                                                                                                                                                                                                                                                                     |
| --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PublicMedia` / `publicMediaSchema`                 | `id`, `url`, `thumbUrl`, `width`, `height`, `altText`, `credit` (nullable). Las URLs se generan con `mediaUrl` y `MEDIA_BASE_URL` en el servicio de medios; permiten una raíz relativa y codifican espacios.                                                                                                                                               |
| `PublicCategory` / `publicCategorySchema`           | `slug`, `name`.                                                                                                                                                                                                                                                                                                                                            |
| `PublicPostSummary` / `publicPostSummarySchema`     | `slug`, `title`, `excerpt`, `cover: PublicMedia \| null`, `category`, `isFeatured`, `publishedAt`, `updatedAt`.                                                                                                                                                                                                                                            |
| `PublicPost` / `publicPostSchema`                   | Resumen más `contentHtml` (generado/saneado al guardar), `seoTitle`, `seoDescription` (ambos nullable).                                                                                                                                                                                                                                                    |
| `PublicPostResult` / `publicPostResultSchema`       | Unión discriminada por `kind`, o `null`.                                                                                                                                                                                                                                                                                                                   |
| `PublicAlbumSummary` / `publicAlbumSummarySchema`   | `slug`, `title`, `description`, `cover: PublicMedia \| null`, `eventDate` y `location` (nullable), `publishedAt`, `updatedAt`.                                                                                                                                                                                                                             |
| `PublicAlbum` / `publicAlbumSchema`                 | Resumen más `photos: { media: PublicMedia, caption, sortOrder }[]`.                                                                                                                                                                                                                                                                                        |
| `PublicSiteSettings` / `publicSiteSettingsSchema`   | `siteName`, `tagline`, `heroTitle`, `heroSubtitle`, `heroMedia`, `heroCtaLabel`, `heroCtaUrl`, `aboutTitle`, `aboutContentHtml`, `aboutMedia`, `contactEmail`, `contactPhone`, `contactAddress`, `contactMapUrl`, `privacyContentHtml`, `defaultSeoTitle`, `defaultSeoDescription`, `defaultOgMedia`, `updatedAt`. Medios, CTA y contacto pueden ser null. |
| `PublicPrivacyNotice` / `publicPrivacyNoticeSchema` | `contentHtml`, `updatedAt`.                                                                                                                                                                                                                                                                                                                                |
| `PublicSocialLink` / `publicSocialLinkSchema`       | `id`, `platform`, `label` y `handle` (nullable), `url` HTTPS, `sortOrder`.                                                                                                                                                                                                                                                                                 |
| `PublicHome` / `publicHomeSchema`                   | `settings`, `featuredPost`, `recentPosts`, `latestAlbums`, `socialLinks`.                                                                                                                                                                                                                                                                                  |
| `SitemapEntry` / `sitemapEntrySchema`               | `url` absoluta y `lastmod`.                                                                                                                                                                                                                                                                                                                                |
| `RssItem` / `rssItemSchema`                         | `url` absoluta, `title`, `description`, `publishedAt`, `updatedAt`.                                                                                                                                                                                                                                                                                        |

Las páginas siguen `{ items, page, pageSize: 12, total }` y se validan con
`publicPostsPageSchema` y `publicAlbumsPageSchema`. En una nota o álbum sin
portada se devuelve `cover: null`; el consumidor puede aplicar el OG por defecto
de los ajustes. `PUBLIC_SITE_URL` resuelve las URLs absolutas de sitemap y RSS.
El `lastmod` de cada detalle es su `updatedAt`; los listados usan el mayor entre
ajustes y contenido de su sección, la landing entre ajustes y todo el contenido,
y el aviso usa la fecha de los ajustes.

## Slugs anteriores y páginas ausentes

```ts
const result = await reader.getPostBySlug('asamblea-anterior');
// { kind: 'redirect', slug: 'asamblea-en-tabasco' }

if (result === null) error(404, 'Nota no encontrada');
if (result.kind === 'redirect') {
  redirect(301, `/notas/${encodeURIComponent(result.slug)}`);
}
return { post: result.post, related: result.related };
```

`error` y `redirect` son las funciones de SvelteKit que importa el consumidor.
Un slug antiguo apunta directamente al slug vigente de la nota, incluso si esta
ha cambiado varias veces. Al despublicarla o archivarla, el alias devuelve
`null`. Una coincidencia publicada directa tiene prioridad sobre un alias.

## ReadCache (ADR-0009 y ADR-0025)

```ts
interface ReadCache {
  read<T>(
    key: 'site-settings' | 'social-links',
    load: () => Promise<T>,
  ): Promise<T>;
}
```

`readCache` es obligatorio y se inyecta al crear el lector. Ajustes y redes,
incluso al pedir home, privacidad o sitemap, pasan por esa interfaz. La
implementación `createNoopReadCache()` llama a `load` cada vez: no hay KV,
Cache API, memoización ni estado compartido entre lectores. Una actualización
se refleja en la siguiente llamada al mismo lector. No se añade una política
de caché de páginas; corresponde a la capa HTTP de SvelteKit.

## Verificación

`pnpm --filter @fo/server test -- public` usa D1 de Miniflare y migraciones reales.
Cubre contenido oculto, paginación/categoría, alias de slugs, home, relacionadas,
medios públicos, fotos ordenadas, ajustes/privacidad, redes visibles, sitemap,
límite RSS, entradas inválidas y lecturas sin caché.
