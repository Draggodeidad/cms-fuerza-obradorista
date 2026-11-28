import { z } from 'zod';
import { isoDateSchema } from '../dto';
import { auditActionSchema, auditEntityTypeSchema } from '../enums';
import { uuidSchema } from '../ids';
import { paginatedResponseSchema, paginationQuerySchema } from '../pagination';

// Better Auth IDs, fixed category IDs and site_settings (1) are not UUID v7.
const auditReferenceSchema = z.string().trim().min(1).max(200);
const filterDateSchema = z.iso.datetime({
  precision: 3,
  error: 'Usa una fecha ISO 8601 UTC con milisegundos.',
});

export const auditQuerySchema = paginationQuerySchema
  .extend({
    userId: auditReferenceSchema.optional(),
    action: auditActionSchema.optional(),
    entityType: auditEntityTypeSchema.optional(),
    entityId: auditReferenceSchema.optional(),
    from: filterDateSchema.optional(),
    to: filterDateSchema.optional(),
  })
  .strict()
  .refine((query) => !query.from || !query.to || query.from <= query.to, {
    path: ['to'],
    message: 'La fecha final debe ser igual o posterior a la inicial.',
  });

export const auditMetadataSchema = z.record(z.string(), z.json()).nullable();
export const auditLogItemSchema = z.object({
  id: uuidSchema,
  userId: z.string().nullable(),
  userEmail: z.string().nullable(),
  action: auditActionSchema,
  entityType: auditEntityTypeSchema,
  entityId: z.string().nullable(),
  summary: z.string().nullable(),
  metadata: auditMetadataSchema,
  ipAddress: z.string().nullable(),
  createdAt: isoDateSchema,
});
export const auditLogPageSchema = paginatedResponseSchema(auditLogItemSchema);

export type AuditQuery = z.infer<typeof auditQuerySchema>;
export type AuditLogItem = z.infer<typeof auditLogItemSchema>;
