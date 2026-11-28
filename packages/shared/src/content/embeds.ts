import { z } from 'zod';
import { embedProviderSchema, type EmbedProvider } from '../enums';
import { hasUnsafeUrlCharacters } from './urls';

export const EMBED_URL_ERROR = 'Esta URL no es de una plataforma permitida';
export const MAX_EMBED_URL_LENGTH = 2048;
export const MAX_EMBED_ID_LENGTH = 256;
export interface Embed {
  provider: EmbedProvider;
  id: string;
  url: string;
}

function recognizeEmbed(value: string): Embed | undefined {
  if (hasUnsafeUrlCharacters(value)) return;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return;
  }
  if (url.protocol !== 'https:' || url.username || url.password || url.port)
    return;
  const host = url.hostname;
  const path = url.pathname;
  let provider: EmbedProvider | undefined;
  let id: string | undefined;
  if (
    [
      'youtube.com',
      'www.youtube.com',
      'm.youtube.com',
      'youtu.be',
      'www.youtu.be',
    ].includes(host)
  ) {
    provider = 'youtube';
    id = host.endsWith('youtu.be')
      ? /^\/([\w-]{11})\/?$/.exec(path)?.[1]
      : path === '/watch'
        ? (url.searchParams.get('v') ?? undefined)
        : /^\/(?:shorts|embed|live)\/([\w-]{11})\/?$/.exec(path)?.[1];
    if (!id || !/^[\w-]{11}$/.test(id)) return;
  } else if (
    [
      'x.com',
      'www.x.com',
      'twitter.com',
      'www.twitter.com',
      'mobile.twitter.com',
    ].includes(host)
  ) {
    provider = 'x';
    id = /^\/[A-Za-z0-9_]{1,15}\/status\/([0-9]+)\/?$/.exec(path)?.[1];
  } else if (
    ['facebook.com', 'www.facebook.com', 'm.facebook.com'].includes(host)
  ) {
    provider = 'facebook';
    id =
      /^\/[^/]+\/posts\/([A-Za-z0-9]+)\/?$/.exec(path)?.[1] ??
      /^\/(?:[^/]+\/)?videos\/([0-9]+)\/?$/.exec(path)?.[1] ??
      /^\/reel\/([0-9]+)\/?$/.exec(path)?.[1];
    if (/^\/watch\/?$/.test(path)) id = url.searchParams.get('v') ?? undefined;
    if (path === '/permalink.php')
      id = url.searchParams.get('story_fbid') ?? undefined;
    if (!id || !/^[A-Za-z0-9]+$/.test(id)) return;
  } else if (['instagram.com', 'www.instagram.com'].includes(host)) {
    provider = 'instagram';
    id = /^\/(?:p|reel|tv)\/([A-Za-z0-9_-]+)\/?$/.exec(path)?.[1];
  } else if (['tiktok.com', 'www.tiktok.com', 'm.tiktok.com'].includes(host)) {
    provider = 'tiktok';
    id = /^\/@[A-Za-z0-9_.]+\/video\/([0-9]+)\/?$/.exec(path)?.[1];
  }
  return provider && id && id.length <= MAX_EMBED_ID_LENGTH
    ? { provider, id, url: value }
    : undefined;
}

export const embedUrlSchema = z
  .string()
  .max(MAX_EMBED_URL_LENGTH, EMBED_URL_ERROR)
  .transform((value, ctx): Embed => {
    const embed = recognizeEmbed(value);
    if (embed) return embed;
    ctx.addIssue({ code: 'custom', message: EMBED_URL_ERROR });
    return z.NEVER;
  });

export function parseEmbedUrl(url: string): Embed {
  const result = embedUrlSchema.safeParse(url);
  if (!result.success) throw new Error(EMBED_URL_ERROR);
  return result.data;
}

export const embedSchema = z
  .object({
    provider: embedProviderSchema,
    id: z.string().min(1).max(MAX_EMBED_ID_LENGTH),
    url: z.string().max(MAX_EMBED_URL_LENGTH),
  })
  .strict()
  .superRefine((embed, ctx) => {
    const parsed = embedUrlSchema.safeParse(embed.url);
    if (
      !parsed.success ||
      parsed.data.provider !== embed.provider ||
      parsed.data.id !== embed.id
    ) {
      ctx.addIssue({ code: 'custom', message: EMBED_URL_ERROR });
    }
  });
