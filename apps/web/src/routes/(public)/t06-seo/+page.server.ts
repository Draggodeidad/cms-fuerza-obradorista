import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
export const load: PageServerLoad = () => {
  if (!import.meta.env.DEV) error(404);
  return {
    seo: {
      title: 'Prueba SEO',
      description: 'Ejemplo de nota',
      canonical: 'https://example.invalid/',
      siteName: 'Ejemplo',
      image: 'https://example.invalid/completa.webp',
      type: 'article' as const,
    },
    jsonLd: {
      '@type': 'NewsArticle',
      headline: '</script><script>&\u2028\u2029',
    },
  };
};
