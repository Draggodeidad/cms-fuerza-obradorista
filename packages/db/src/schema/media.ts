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

export const media = sqliteTable(
  'media',
  {
    id: text('id').primaryKey(),
    r2Key: text('r2_key').notNull().unique(),
    thumbR2Key: text('thumb_r2_key').notNull().unique(),
    originalName: text('original_name'),
    mimeType: text('mime_type', {
      enum: ['image/webp', 'image/jpeg', 'image/png', 'image/avif'],
    }).notNull(),
    sizeBytes: integer('size_bytes').notNull(),
    width: integer('width').notNull(),
    height: integer('height').notNull(),
    altText: text('alt_text').notNull().default(''),
    credit: text('credit'),
    uploadedBy: text('uploaded_by').references(() => user.id, {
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
      'media_mime_type_check',
      sql`${table.mimeType} IN ('image/webp', 'image/jpeg', 'image/png', 'image/avif')`,
    ),
    check('media_size_bytes_check', sql`${table.sizeBytes} > 0`),
    check('media_width_check', sql`${table.width} > 0`),
    check('media_height_check', sql`${table.height} > 0`),
    index('idx_media_created_at').on(desc(table.createdAt)),
  ],
);
