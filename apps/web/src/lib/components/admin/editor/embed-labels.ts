import type { Embed } from '@fo/shared/content/embeds';

/** The same action labels as the server-rendered reading facade. */
export const embedLabels: Record<Embed['provider'], string> = {
  youtube: 'Ver video de YouTube',
  x: 'Ver publicación en X',
  facebook: 'Ver publicación en Facebook',
  instagram: 'Ver publicación en Instagram',
  tiktok: 'Ver video de TikTok',
};
