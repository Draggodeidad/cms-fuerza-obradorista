import { getReader } from '$lib/server/public-reader';
import { publicPrivacyText as t } from '@fo/shared/ui-text/public-privacy';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
  const notice = await getReader(event).getPrivacyNotice();
  if (import.meta.env.DEV && event.url.searchParams.has('__t34_empty')) {
    notice.contentHtml = '';
  }
  if (import.meta.env.DEV && event.url.searchParams.has('__t34_text')) {
    notice.contentHtml =
      '<p>Este aviso explica cómo se protegen los datos personales.</p>';
  }
  const canonical = new URL('/aviso-de-privacidad', event.url.origin).href;
  return {
    notice,
    seo: { title: t.title, description: t.description, canonical },
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: t.title,
      description: t.description,
      url: canonical,
    },
  };
};
