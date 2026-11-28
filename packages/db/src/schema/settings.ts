import { sql } from 'drizzle-orm';
import { check, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { nowMilliseconds } from './columns.js';
import { user } from './auth.js';
import { media } from './media.js';

export const siteSettings = sqliteTable(
  'site_settings',
  {
    id: integer('id').primaryKey(),
    siteName: text('site_name').notNull().default('Fuerza Obradorista'),
    tagline: text('tagline').notNull().default(''),
    heroTitle: text('hero_title').notNull().default(''),
    heroSubtitle: text('hero_subtitle').notNull().default(''),
    heroMediaId: text('hero_media_id').references(() => media.id, {
      onDelete: 'set null',
    }),
    heroCtaLabel: text('hero_cta_label'),
    heroCtaUrl: text('hero_cta_url'),
    aboutTitle: text('about_title').notNull().default('Quiénes somos'),
    aboutContentJson: text('about_content_json').notNull().default('{}'),
    aboutContentHtml: text('about_content_html').notNull().default(''),
    aboutMediaId: text('about_media_id').references(() => media.id, {
      onDelete: 'set null',
    }),
    contactEmail: text('contact_email'),
    contactPhone: text('contact_phone'),
    contactAddress: text('contact_address'),
    contactMapUrl: text('contact_map_url'),
    privacyContentJson: text('privacy_content_json').notNull().default('{}'),
    privacyContentHtml: text('privacy_content_html').notNull().default(''),
    defaultSeoTitle: text('default_seo_title')
      .notNull()
      .default('Fuerza Obradorista'),
    defaultSeoDescription: text('default_seo_description')
      .notNull()
      .default(''),
    defaultOgMediaId: text('default_og_media_id').references(() => media.id, {
      onDelete: 'set null',
    }),
    updatedBy: text('updated_by').references(() => user.id, {
      onDelete: 'set null',
    }),
    updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(nowMilliseconds)
      .$onUpdate(() => new Date()),
  },
  (table) => [check('site_settings_id_check', sql`${table.id} = 1`)],
);
