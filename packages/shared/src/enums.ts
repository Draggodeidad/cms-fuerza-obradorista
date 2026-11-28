import { z } from 'zod';

// Keep these lists equivalent to the TEXT CHECK constraints in database.sql.
export const roles = ['admin', 'editor'] as const;
export const postStatuses = ['draft', 'published', 'archived'] as const;
export const albumStatuses = ['draft', 'published', 'archived'] as const;
export const socialPlatforms = [
  'facebook',
  'instagram',
  'x',
  'tiktok',
  'youtube',
  'threads',
  'whatsapp',
  'telegram',
  'linkedin',
  'website',
] as const;
export const auditActions = [
  'create',
  'update',
  'delete',
  'publish',
  'unpublish',
  'archive',
  'login',
  'login_failed',
  'logout',
  'role_change',
  'ban',
  'unban',
] as const;
export const auditEntityTypes = [
  'post',
  'album',
  'album_photo',
  'media',
  'social_link',
  'site_settings',
  'category',
  'user',
  'session',
] as const;
// Embeds are constrained by the spec/constitution, not a database CHECK.
export const embedProviders = [
  'youtube',
  'x',
  'facebook',
  'instagram',
  'tiktok',
] as const;

export const roleSchema = z.enum(roles);
export const postStatusSchema = z.enum(postStatuses);
export const albumStatusSchema = z.enum(albumStatuses);
export const socialPlatformSchema = z.enum(socialPlatforms);
export const auditActionSchema = z.enum(auditActions);
export const auditEntityTypeSchema = z.enum(auditEntityTypes);
export const embedProviderSchema = z.enum(embedProviders);

export type Role = z.infer<typeof roleSchema>;
export type PostStatus = z.infer<typeof postStatusSchema>;
export type AlbumStatus = z.infer<typeof albumStatusSchema>;
export type SocialPlatform = z.infer<typeof socialPlatformSchema>;
export type AuditAction = z.infer<typeof auditActionSchema>;
export type AuditEntityType = z.infer<typeof auditEntityTypeSchema>;
export type EmbedProvider = z.infer<typeof embedProviderSchema>;
