import { z } from 'zod';
import type { MediaItem } from '../dto';
import { uuidSchema } from '../ids';
import { paginationQuerySchema } from '../pagination';

export const mediaParamsSchema = z.object({ id: uuidSchema });
export const mediaQuerySchema = paginationQuerySchema.extend({
  q: z.string().trim().max(200).optional(),
});
export const emptyMediaQuerySchema = z.object({}).strict();
export const publicMediaParamsSchema = z.object({
  key: z
    .string()
    .min(1)
    .max(1024)
    .refine(
      (key) => !key.split('/').some((part) => part === '.' || part === '..'),
      'La ruta de la imagen no es válida.',
    ),
});

const dimensionSchema = z
  .union([z.string().regex(/^\d+$/), z.number()])
  .pipe(z.coerce.number<string | number>().int().positive().max(0xffffffff));
const altTextSchema = z.string().max(1000);
const creditSchema = z.string().max(500);

// Size and MIME are checked by the service to preserve the 413/415 contract.
export const mediaUploadSchema = z
  .object({
    image: z.instanceof(File, { error: 'Selecciona una imagen.' }),
    thumbnail: z.instanceof(File, { error: 'Selecciona una miniatura.' }),
    width: dimensionSchema.optional(),
    height: dimensionSchema.optional(),
    altText: altTextSchema.optional(),
    credit: creditSchema.optional(),
  })
  .strict();

export const mediaPatchSchema = z
  .object({
    altText: altTextSchema.optional(),
    credit: creditSchema.nullable().optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'Indica el texto alternativo o el crédito que deseas cambiar.',
  });

export const mediaUsageSchema = z.object({
  type: z.enum([
    'post_cover',
    'post_content',
    'album_photo',
    'album_cover',
    'settings_hero',
    'settings_about',
    'settings_og',
    'settings_about_content',
    'settings_privacy_content',
  ]),
  id: z.string(),
  title: z.string(),
});
export type MediaQuery = z.infer<typeof mediaQuerySchema>;
export type MediaUpload = z.infer<typeof mediaUploadSchema>;
export type MediaPatch = z.infer<typeof mediaPatchSchema>;
export type MediaUsage = z.infer<typeof mediaUsageSchema>;

export const staleContentSchema = mediaUsageSchema.extend({
  type: z.enum([
    'post_content',
    'settings_about_content',
    'settings_privacy_content',
  ]),
});
export type StaleContent = z.infer<typeof staleContentSchema>;
export interface MediaPatchResult extends MediaItem {
  staleContent: StaleContent[];
}
