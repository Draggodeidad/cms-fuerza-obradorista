import { z } from 'zod';
import { isoDateSchema } from '../dto';
import { socialPlatformSchema } from '../enums';
import { paginatedResponseSchema, paginationQuerySchema } from '../pagination';

export const publicSlugSchema = z
  .string()
  .min(1)
  .max(200)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const publicPageQuerySchema = paginationQuerySchema.pick({ page: true });
export const publicPostsQuerySchema = publicPageQuerySchema.extend({
  categorySlug: publicSlugSchema.optional(),
});
export type PublicPageQuery = z.input<typeof publicPageQuerySchema>;
export type PublicPostsQuery = z.input<typeof publicPostsQuerySchema>;

// Explicit allowlists: never reuse administrative DTOs containing author IDs,
// storage keys, uploader information or the editor's JSON document.
export const publicMediaSchema = z.strictObject({
  id: z.string(),
  url: z.string(),
  thumbUrl: z.string(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  altText: z.string(),
  credit: z.string().nullable(),
});
export type PublicMedia = z.infer<typeof publicMediaSchema>;

export const publicCategorySchema = z.strictObject({
  slug: z.string(),
  name: z.string(),
});
export type PublicCategory = z.infer<typeof publicCategorySchema>;
export const publicPostSummarySchema = z.strictObject({
  slug: z.string(),
  title: z.string(),
  excerpt: z.string(),
  cover: publicMediaSchema.nullable(),
  category: publicCategorySchema,
  isFeatured: z.boolean(),
  publishedAt: isoDateSchema,
  updatedAt: isoDateSchema,
});
export const publicPostSchema = publicPostSummarySchema.extend({
  contentHtml: z.string(),
  seoTitle: z.string().nullable(),
  seoDescription: z.string().nullable(),
});
export type PublicPostSummary = z.infer<typeof publicPostSummarySchema>;
export type PublicPost = z.infer<typeof publicPostSchema>;
export const publicPostsPageSchema = paginatedResponseSchema(
  publicPostSummarySchema,
);
export const publicPostResultSchema = z.union([
  z.strictObject({
    kind: z.literal('post'),
    post: publicPostSchema,
    related: z.array(publicPostSummarySchema).max(3),
  }),
  z.strictObject({ kind: z.literal('redirect'), slug: z.string() }),
  z.null(),
]);
export type PublicPostResult = z.infer<typeof publicPostResultSchema>;

export const publicAlbumSummarySchema = z.strictObject({
  slug: z.string(),
  title: z.string(),
  description: z.string(),
  cover: publicMediaSchema.nullable(),
  eventDate: isoDateSchema.nullable(),
  location: z.string().nullable(),
  publishedAt: isoDateSchema,
  updatedAt: isoDateSchema,
});
export const publicAlbumPhotoSchema = z.strictObject({
  media: publicMediaSchema,
  caption: z.string(),
  sortOrder: z.number().int(),
});
export const publicAlbumSchema = publicAlbumSummarySchema.extend({
  photos: z.array(publicAlbumPhotoSchema),
});
export type PublicAlbumSummary = z.infer<typeof publicAlbumSummarySchema>;
export type PublicAlbum = z.infer<typeof publicAlbumSchema>;
export const publicAlbumsPageSchema = paginatedResponseSchema(
  publicAlbumSummarySchema,
);

export const publicSiteSettingsSchema = z.strictObject({
  siteName: z.string(),
  tagline: z.string(),
  heroTitle: z.string(),
  heroSubtitle: z.string(),
  heroMedia: publicMediaSchema.nullable(),
  heroCtaLabel: z.string().nullable(),
  heroCtaUrl: z.string().nullable(),
  aboutTitle: z.string(),
  aboutContentHtml: z.string(),
  aboutMedia: publicMediaSchema.nullable(),
  contactEmail: z.string().nullable(),
  contactPhone: z.string().nullable(),
  contactAddress: z.string().nullable(),
  contactMapUrl: z.string().nullable(),
  privacyContentHtml: z.string(),
  defaultSeoTitle: z.string(),
  defaultSeoDescription: z.string(),
  defaultOgMedia: publicMediaSchema.nullable(),
  updatedAt: isoDateSchema,
});
export type PublicSiteSettings = z.infer<typeof publicSiteSettingsSchema>;
export const publicPrivacyNoticeSchema = z.strictObject({
  contentHtml: z.string(),
  updatedAt: isoDateSchema,
});
export type PublicPrivacyNotice = z.infer<typeof publicPrivacyNoticeSchema>;
export const publicSocialLinkSchema = z.strictObject({
  id: z.string(),
  platform: socialPlatformSchema,
  label: z.string().nullable(),
  handle: z.string().nullable(),
  url: z.url({ protocol: /^https$/ }),
  sortOrder: z.number().int(),
});
export type PublicSocialLink = z.infer<typeof publicSocialLinkSchema>;
export const publicHomeSchema = z.strictObject({
  settings: publicSiteSettingsSchema,
  featuredPost: publicPostSummarySchema.nullable(),
  recentPosts: z.array(publicPostSummarySchema).max(6),
  latestAlbums: z.array(publicAlbumSummarySchema).max(6),
  socialLinks: z.array(publicSocialLinkSchema),
});
export type PublicHome = z.infer<typeof publicHomeSchema>;
export const sitemapEntrySchema = z.strictObject({
  url: z.url(),
  lastmod: isoDateSchema,
});
export type SitemapEntry = z.infer<typeof sitemapEntrySchema>;
export const rssItemSchema = z.strictObject({
  url: z.url(),
  title: z.string(),
  description: z.string(),
  publishedAt: isoDateSchema,
  updatedAt: isoDateSchema,
});
export type RssItem = z.infer<typeof rssItemSchema>;
