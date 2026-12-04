import { getReader } from '$lib/server/public-reader';
import { escapeXml } from '../xml';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async (event) => {
  const entries = await getReader(event).listSitemapEntries();
  const urls = entries
    .map(
      ({ url, lastmod }) =>
        `<url><loc>${escapeXml(url)}</loc><lastmod>${escapeXml(new Date(lastmod).toISOString())}</lastmod></url>`,
    )
    .join('');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
