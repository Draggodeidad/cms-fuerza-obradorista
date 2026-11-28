import {
  album,
  albumPhoto,
  post,
  postSlugRedirect,
  siteSettings,
  socialLink,
} from '@fo/db';
import { eq } from 'drizzle-orm';
import { insertMedia, insertUser, testDeps } from '../helpers/db';

// Dates are deterministic Unix milliseconds; publication order deliberately
// disagrees with updatedAt and includes newer hidden content.
export const publishedTime = (index: number) =>
  new Date(1_700_000_000_123 + index * 60_000);
export const updatedTime = new Date(1_800_000_000_456);

export async function publicFixtures() {
  const deps = testDeps();
  await deps.db.delete(postSlugRedirect);
  await deps.db.delete(post);
  await deps.db.delete(albumPhoto);
  await deps.db.delete(album);
  await deps.db.delete(socialLink);
  const author = await insertUser();
  const cover = await insertMedia({
    altText: 'Participantes en la asamblea',
    credit: 'Equipo local',
    r2Key: `media/${author.id}/foto con espacio.webp`,
    uploadedBy: author.id,
    originalName: 'archivo-interno.webp',
  });
  const secondPhoto = await insertMedia({ altText: 'Plaza de la asamblea' });

  for (let i = 0; i < 15; i++) {
    await deps.db.insert(post).values({
      id: `public-post-${i}`,
      slug: `nota-${i}`,
      title: `Nota ${i}`,
      excerpt: `Resumen ${i}`,
      categoryId: i < 13 ? 'cat_noticia' : 'cat_comunicado',
      status: 'published',
      publishedAt: publishedTime(i),
      updatedAt: i === 0 ? updatedTime : publishedTime(i),
      isFeatured: i === 1 || i === 11,
      coverMediaId: cover.id,
      contentJson: '{"private":"editor-json"}',
      contentHtml: `<p>Cuerpo ${i}</p>`,
      seoTitle: `SEO ${i}`,
      authorId: author.id,
      updatedBy: author.id,
    });
    await deps.db.insert(album).values({
      id: `public-album-${i}`,
      slug: `album-${i}`,
      title: `Álbum ${i}`,
      status: 'published',
      publishedAt: publishedTime(i),
      updatedAt: publishedTime(i),
      eventDate: publishedTime(0),
      location: 'Villahermosa',
      coverMediaId: cover.id,
      createdBy: author.id,
      updatedBy: author.id,
    });
  }
  for (const status of ['draft', 'archived'] as const) {
    await deps.db.insert(post).values({
      id: `post-${status}`,
      slug: `nota-${status}`,
      title: status,
      categoryId: 'cat_noticia',
      status,
      isFeatured: true,
      publishedAt: publishedTime(100),
      authorId: author.id,
    });
    await deps.db.insert(album).values({
      id: `album-${status}`,
      slug: `album-${status}`,
      title: status,
      status,
      publishedAt: publishedTime(100),
    });
    await deps.db
      .insert(postSlugRedirect)
      .values({ oldSlug: `anterior-${status}`, postId: `post-${status}` });
  }
  await deps.db
    .insert(postSlugRedirect)
    .values({ oldSlug: 'nota-anterior', postId: 'public-post-12' });
  // Insert deliberately out of display order.
  await deps.db.insert(albumPhoto).values({
    albumId: 'public-album-14',
    mediaId: cover.id,
    caption: 'Segunda',
    sortOrder: 20,
  });
  await deps.db.insert(albumPhoto).values({
    albumId: 'public-album-14',
    mediaId: secondPhoto.id,
    caption: 'Primera',
    sortOrder: 10,
  });
  await deps.db
    .insert(albumPhoto)
    .values({ albumId: 'album-draft', mediaId: cover.id });
  await deps.db
    .insert(albumPhoto)
    .values({ albumId: 'album-archived', mediaId: cover.id });
  for (const [id, sortOrder, isVisible] of [
    ['visible-late', 20, true],
    ['hidden', 0, false],
    ['visible-first', 10, true],
  ] as const) {
    await deps.db.insert(socialLink).values({
      id,
      platform: 'facebook',
      url: `https://example.test/${id}`,
      sortOrder,
      isVisible,
    });
  }
  await deps.db
    .update(siteSettings)
    .set({
      siteName: 'Portal de prueba',
      heroTitle: 'Organización local',
      heroMediaId: cover.id,
      aboutMediaId: secondPhoto.id,
      defaultOgMediaId: cover.id,
      aboutContentJson: '{"private":"about-json"}',
      aboutContentHtml: '<p>Quiénes somos</p>',
      privacyContentJson: '{"private":"privacy-json"}',
      privacyContentHtml: '<p>Aviso vigente</p>',
      updatedBy: author.id,
      updatedAt: publishedTime(0),
    })
    .where(eq(siteSettings.id, 1));
  return { deps, author, cover, secondPhoto };
}
