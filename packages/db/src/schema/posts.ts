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
import { media } from './media.js';

export const category = sqliteTable('category', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .notNull()
    .default(nowMilliseconds),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
    .notNull()
    .default(nowMilliseconds)
    .$onUpdate(() => new Date()),
});

export const post = sqliteTable(
  'post',
  {
    id: text('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    title: text('title').notNull(),
    excerpt: text('excerpt').notNull().default(''),
    contentJson: text('content_json').notNull().default('{}'),
    contentHtml: text('content_html').notNull().default(''),
    coverMediaId: text('cover_media_id').references(() => media.id, {
      onDelete: 'set null',
    }),
    categoryId: text('category_id')
      .notNull()
      .references(() => category.id, { onDelete: 'restrict' }),
    status: text('status', { enum: ['draft', 'published', 'archived'] })
      .notNull()
      .default('draft'),
    isFeatured: integer('is_featured', { mode: 'boolean' })
      .notNull()
      .default(false),
    publishedAt: integer('published_at', { mode: 'timestamp_ms' }),
    seoTitle: text('seo_title'),
    seoDescription: text('seo_description'),
    authorId: text('author_id').references(() => user.id, {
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
      'post_status_check',
      sql`${table.status} IN ('draft', 'published', 'archived')`,
    ),
    check('post_is_featured_check', sql`${table.isFeatured} IN (0, 1)`),
    check(
      'post_published_at_check',
      sql`${table.status} <> 'published' OR ${table.publishedAt} IS NOT NULL`,
    ),
    index('idx_post_status_published').on(
      table.status,
      desc(table.publishedAt),
    ),
    index('idx_post_category_published').on(
      table.categoryId,
      table.status,
      desc(table.publishedAt),
    ),
    index('idx_post_featured').on(
      table.isFeatured,
      table.status,
      desc(table.publishedAt),
    ),
  ],
);

export const postSlugRedirect = sqliteTable(
  'post_slug_redirect',
  {
    oldSlug: text('old_slug').primaryKey(),
    postId: text('post_id')
      .notNull()
      .references(() => post.id, { onDelete: 'cascade' }),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(nowMilliseconds),
  },
  (table) => [index('idx_post_slug_redirect_post').on(table.postId)],
);
