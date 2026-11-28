import { desc, sql } from 'drizzle-orm';
import {
  check,
  index,
  integer,
  sqliteTable,
  text,
} from 'drizzle-orm/sqlite-core';
import { nowMilliseconds } from './columns.js';
import { user } from './auth.js';

export const auditLog = sqliteTable(
  'audit_log',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').references(() => user.id, { onDelete: 'set null' }),
    userEmail: text('user_email'),
    action: text('action', {
      enum: [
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
      ],
    }).notNull(),
    entityType: text('entity_type', {
      enum: [
        'post',
        'album',
        'album_photo',
        'media',
        'social_link',
        'site_settings',
        'category',
        'user',
        'session',
      ],
    }).notNull(),
    entityId: text('entity_id'),
    summary: text('summary'),
    metadata: text('metadata'),
    ipAddress: text('ip_address'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(nowMilliseconds),
  },
  (table) => [
    check(
      'audit_log_action_check',
      sql`${table.action} IN ( 'create', 'update', 'delete', 'publish', 'unpublish', 'archive', 'login', 'login_failed', 'logout', 'role_change', 'ban', 'unban' )`,
    ),
    check(
      'audit_log_entity_type_check',
      sql`${table.entityType} IN ( 'post', 'album', 'album_photo', 'media', 'social_link', 'site_settings', 'category', 'user', 'session' )`,
    ),
    index('idx_audit_log_created').on(desc(table.createdAt)),
    index('idx_audit_log_entity').on(table.entityType, table.entityId),
    index('idx_audit_log_user').on(table.userId, desc(table.createdAt)),
  ],
);
