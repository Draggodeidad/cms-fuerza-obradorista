import { sql } from 'drizzle-orm';
import {
  check,
  index,
  integer,
  sqliteTable,
  text,
} from 'drizzle-orm/sqlite-core';
import { nowMilliseconds } from './columns.js';

export const socialLink = sqliteTable(
  'social_link',
  {
    id: text('id').primaryKey(),
    platform: text('platform', {
      enum: [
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
      ],
    }).notNull(),
    label: text('label'),
    handle: text('handle'),
    url: text('url').notNull(),
    sortOrder: integer('sort_order').notNull().default(0),
    isVisible: integer('is_visible', { mode: 'boolean' })
      .notNull()
      .default(true),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(nowMilliseconds),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(nowMilliseconds)
      .$onUpdate(() => new Date()),
  },
  (table) => [
    check(
      'social_link_platform_check',
      sql`${table.platform} IN ( 'facebook', 'instagram', 'x', 'tiktok', 'youtube', 'threads', 'whatsapp', 'telegram', 'linkedin', 'website' )`,
    ),
    check('social_link_url_check', sql`${table.url} LIKE 'https://%'`),
    check('social_link_is_visible_check', sql`${table.isVisible} IN (0, 1)`),
    index('idx_social_link_visible_order').on(table.isVisible, table.sortOrder),
  ],
);
