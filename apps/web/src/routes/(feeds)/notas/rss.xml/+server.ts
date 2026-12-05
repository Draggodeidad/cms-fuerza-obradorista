import { getReader } from '$lib/server/public-reader';
import { env } from 'cloudflare:workers';
import { escapeXml } from '../../xml';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async (event) => {
  const reader = getReader(event);
  const [items, settings] = await Promise.all([
    reader.listRssItems(),
    reader.getSiteSettings(),
  ]);
  const link = new URL('/', env.PUBLIC_SITE_URL).href;
  const date = (value: string) => new Date(value).toUTCString();
  const latest = items.reduce(
    (value, item) => (item.updatedAt > value ? item.updatedAt : value),
    settings.updatedAt,
  );
  const entries = items
    .map(
      (item) =>
        `<item><title>${escapeXml(item.title)}</title><link>${escapeXml(item.url)}</link><guid isPermaLink="true">${escapeXml(item.url)}</guid><description>${escapeXml(item.description)}</description><pubDate>${date(item.publishedAt)}</pubDate></item>`,
    )
    .join('');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${escapeXml(settings.siteName)}</title><link>${escapeXml(link)}</link><description>${escapeXml(settings.defaultSeoDescription)}</description><language>es-MX</language><lastBuildDate>${date(latest)}</lastBuildDate>${entries}</channel></rss>`,
    { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } },
  );
};
