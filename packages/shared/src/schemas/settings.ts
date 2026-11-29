import { z } from 'zod';
import { contentDocumentSchema } from '../content/schema';
import { hasUnsafeUrlCharacters } from '../content/urls';
import { isoDateSchema, type MediaItem } from '../dto';
import { uuidSchema } from '../ids';

export const emptySettingsQuerySchema = z.object({}).strict();

function isHttpsUrl(value: string): boolean {
  if (!value.startsWith('https://') || hasUnsafeUrlCharacters(value))
    return false;
  try {
    const url = new URL(value);
    return (
      url.protocol === 'https:' &&
      !!url.hostname &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}

export const heroCtaUrlSchema = z
  .string()
  .max(2048)
  .refine(
    (value) =>
      !hasUnsafeUrlCharacters(value) &&
      (/^\/(?!\/)/.test(value) || isHttpsUrl(value)),
    'Usa una URL https:// o una ruta que empiece por /, sin //.',
  );

const title = z.string().trim().max(300);
const description = z.string().trim().max(2000);
const nullableMediaId = uuidSchema.nullable();

/** PUT replaces every editable field. HTML and actor metadata are server-owned. */
export const updateSettingsSchema = z
  .object({
    siteName: title.min(1),
    tagline: description,
    hero: z
      .object({
        title,
        subtitle: description,
        mediaId: nullableMediaId,
        ctaLabel: title.nullable(),
        ctaUrl: heroCtaUrlSchema.nullable(),
      })
      .strict(),
    about: z
      .object({
        title,
        contentJson: contentDocumentSchema,
        mediaId: nullableMediaId,
      })
      .strict(),
    contact: z
      .object({
        email: z.email().max(254).nullable(),
        phone: z.string().trim().max(100).nullable(),
        address: description.nullable(),
        mapUrl: z
          .string()
          .max(2048)
          .refine(isHttpsUrl, 'Usa una URL https:// válida.')
          .nullable(),
      })
      .strict(),
    privacy: z.object({ contentJson: contentDocumentSchema }).strict(),
    seo: z
      .object({
        title,
        description,
        ogMediaId: nullableMediaId,
      })
      .strict(),
    updatedAt: isoDateSchema,
  })
  .strict();

export type UpdateSettingsInput = z.infer<typeof updateSettingsSchema>;
export interface SiteSettingsDetail {
  id: 1;
  siteName: string;
  tagline: string;
  hero: UpdateSettingsInput['hero'] & { media: MediaItem | null };
  about: UpdateSettingsInput['about'] & {
    contentHtml: string;
    media: MediaItem | null;
  };
  contact: UpdateSettingsInput['contact'];
  privacy: UpdateSettingsInput['privacy'] & { contentHtml: string };
  seo: UpdateSettingsInput['seo'] & { ogMedia: MediaItem | null };
  updatedBy: string | null;
  updatedAt: string;
}

export const rerenderSettingsSchema = z.object({}).strict();
