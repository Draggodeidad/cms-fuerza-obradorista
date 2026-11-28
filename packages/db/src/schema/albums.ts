import { desc, sql } from 'drizzle-orm';
import {
  check,
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
} from 'drizzle-orm/sqlite-core';
import { nowMilliseconds } from './columns.js';
import { user } from './auth.js';
import { media } from './media.js';

export const album = sqliteTable(
  'album',
  {
    id: text('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    title: text('title').notNull(),
    description: text('description').notNull().default(''),
    coverMediaId: text('cover_media_id').references(() => media.id, {
      onDelete: 'set null',
    }),
    eventDate: integer('event_date', { mode: 'timestamp_ms' }),
    location: text('location'),
    status: text('status', { enum: ['draft', 'published', 'archived'] })
      .notNull()
      .default('draft'),
    publishedAt: integer('published_at', { mode: 'timestamp_ms' }),
    createdBy: text('created_by').references(() => user.id, {
      onDelete: 'set null',
    }),
    updatedBy: text('updated_by').references(() => user.id, {
      onDelete: 'set null',
    }),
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
      'album_status_check',
      sql`${table.status} IN ('draft', 'published', 'archived')`,
    ),
    check(
      'album_published_at_check',
      sql`${table.status} <> 'published' OR ${table.publishedAt} IS NOT NULL`,
    ),
    index('idx_album_status_published').on(
      table.status,
      desc(table.publishedAt),
    ),
  ],
);

export const albumPhoto = sqliteTable(
  'album_photo',
  {
    albumId: text('album_id')
      .notNull()
      .references(() => album.id, { onDelete: 'cascade' }),
    mediaId: text('media_id')
      .notNull()
      .references(() => media.id, { onDelete: 'cascade' }),
    caption: text('caption').notNull().default(''),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(nowMilliseconds),
  },
  (table) => [
    primaryKey({ columns: [table.albumId, table.mediaId] }),
    index('idx_album_photo_order').on(table.albumId, table.sortOrder),
    index('idx_album_photo_media').on(table.mediaId),
  ],
);
