import { z } from 'zod';
import { socialPlatforms, type SocialPlatform } from '../enums';
import { uuidSchema } from '../ids';
import { paginationQuerySchema } from '../pagination';

export const emptySocialQuerySchema = z.object({}).strict();
export const socialParamsSchema = z.object({ id: uuidSchema }).strict();
export const socialQuerySchema = paginationQuerySchema.strict();

const editableFields = {
  platform: z.enum(socialPlatforms, {
    error: 'Elige una plataforma permitida.',
  }),
  url: z
    .string({ error: 'Escribe una URL válida con https://.' })
    .refine((value) => {
      // Check the original string before URL parsing can discard whitespace.
      if (/[\s\p{Cc}]/u.test(value) || !value.startsWith('https://'))
        return false;
      try {
        const url = new URL(value);
        return (
          url.protocol === 'https:' &&
          url.host !== '' &&
          url.username === '' &&
          url.password === ''
        );
      } catch {
        return false;
      }
    }, 'Escribe una URL válida con https://, sin espacios, caracteres de control ni credenciales.'),
  label: z.string().trim().max(200).nullable(),
  handle: z.string().trim().max(200).nullable(),
  visible: z.boolean(),
};

export const createSocialLinkSchema = z
  .object({
    ...editableFields,
    label: editableFields.label.optional(),
    handle: editableFields.handle.optional(),
    visible: editableFields.visible.default(true),
  })
  .strict();
export const updateSocialLinkSchema = z
  .object(editableFields)
  .partial()
  .strict()
  .refine(
    (input) => Object.keys(input).length > 0,
    'Indica al menos un cambio.',
  );
export const socialOrderSchema = z
  .object({ ids: z.array(uuidSchema) })
  .strict();

export type SocialQuery = z.infer<typeof socialQuerySchema>;
export type CreateSocialLinkInput = z.infer<typeof createSocialLinkSchema>;
export type UpdateSocialLinkInput = z.infer<typeof updateSocialLinkSchema>;
export interface SocialLinkItem {
  id: string;
  platform: SocialPlatform;
  label: string | null;
  handle: string | null;
  url: string;
  visible: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}
