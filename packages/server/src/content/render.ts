import { hasUnsafeUrlCharacters } from '@fo/shared/content/urls';
import type { MediaItem } from '@fo/shared/dto';
import type { Embed } from '@fo/shared/content/embeds';
import {
  collectMediaIds,
  contentDocumentSchema,
  type BlockNode,
  type InlineNode,
} from '@fo/shared/content/schema';

export interface RenderContentOptions {
  resolveMedia: (
    id: string,
  ) => MediaItem | null | undefined | Promise<MediaItem | null | undefined>;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    switch (character) {
      case '&':
        return '&amp;';
      case '<':
        return '&lt;';
      case '>':
        return '&gt;';
      case '"':
        return '&quot;';
      default:
        return '&#39;';
    }
  });
}

const embedLabels = {
  youtube: 'Ver video de YouTube',
  x: 'Ver publicación en X',
  facebook: 'Ver publicación en Facebook',
  instagram: 'Ver publicación en Instagram',
  tiktok: 'Ver video de TikTok',
} satisfies Record<Embed['provider'], string>;

function renderEmbed(embed: Embed): string {
  const label = embedLabels[embed.provider];
  const thumbnail =
    embed.provider === 'youtube'
      ? `<img src="https://i.ytimg.com/vi/${escapeHtml(embed.id)}/hqdefault.jpg" width="480" height="360" alt="" loading="lazy" decoding="async">`
      : '';
  return `<figure class="embed-facade">${thumbnail}<a href="${escapeHtml(embed.url)}" target="_blank" rel="noopener noreferrer nofollow">${label}</a><button type="button" data-provider="${escapeHtml(embed.provider)}" data-id="${escapeHtml(embed.id)}">${label}</button></figure>`;
}

/** Resolver URLs are trusted application data, but still require safe URL contexts. */
function mediaSource(value: string): string {
  if (hasUnsafeUrlCharacters(value))
    throw new Error('La URL del medio no es válida');
  if (!/^\/(?!\/)/.test(value)) {
    let url: URL;
    try {
      url = new URL(value);
    } catch {
      throw new Error('La URL del medio no es válida');
    }
    if (
      !['http:', 'https:'].includes(url.protocol) ||
      url.username ||
      url.password
    ) {
      throw new Error('La URL del medio no es válida');
    }
  }
  // A comma in a URL would otherwise split the srcset candidates.
  return escapeHtml(value.replace(/,/g, '%2C'));
}

function renderInline(nodes: InlineNode[] = []): string {
  return nodes
    .map((node) => {
      if (node.type === 'hardBreak') return '<br>';
      let html = escapeHtml(node.text);
      for (const mark of node.marks ?? []) {
        switch (mark.type) {
          case 'bold':
            html = `<strong>${html}</strong>`;
            break;
          case 'italic':
            html = `<em>${html}</em>`;
            break;
          case 'underline':
            html = `<u>${html}</u>`;
            break;
          case 'link': {
            const target = mark.attrs.href.toLowerCase().startsWith('mailto:')
              ? ''
              : ' target="_blank"';
            html = `<a href="${escapeHtml(mark.attrs.href)}"${target} rel="noopener noreferrer nofollow">${html}</a>`;
            break;
          }
        }
      }
      return html;
    })
    .join('');
}

/** Validates input again at the server boundary; never accepts client HTML. */
export async function renderContent(
  value: unknown,
  { resolveMedia }: RenderContentOptions,
): Promise<string> {
  const doc = contentDocumentSchema.parse(value);
  const media = new Map<string, MediaItem>();
  await Promise.all(
    collectMediaIds(doc).map(async (id) => {
      const item = await resolveMedia(id);
      if (!item || item.id !== id)
        throw new Error(`No se encontró el medio ${id}`);
      if (
        !Number.isSafeInteger(item.width) ||
        item.width <= 0 ||
        !Number.isSafeInteger(item.height) ||
        item.height <= 0
      ) {
        throw new Error(`Las dimensiones del medio ${id} no son válidas`);
      }
      media.set(id, item);
    }),
  );
  const renderBlocks = (nodes: BlockNode[]): string =>
    nodes
      .map((node): string => {
        switch (node.type) {
          case 'paragraph':
            return `<p>${renderInline(node.content)}</p>`;
          case 'heading':
            return `<h${node.attrs.level}>${renderInline(node.content)}</h${node.attrs.level}>`;
          case 'horizontalRule':
            return '<hr>';
          case 'blockquote':
            return `<blockquote>${renderBlocks(node.content)}</blockquote>`;
          case 'bulletList':
          case 'orderedList': {
            const tag = node.type === 'bulletList' ? 'ul' : 'ol';
            return `<${tag}>${node.content.map((item) => `<li>${renderBlocks(item.content)}</li>`).join('')}</${tag}>`;
          }
          case 'embed':
            return renderEmbed(node.attrs);
          case 'image': {
            const item = media.get(node.attrs.mediaId);
            if (!item)
              throw new Error(`No se encontró el medio ${node.attrs.mediaId}`);
            const source = mediaSource(item.url);
            const thumbnail = mediaSource(item.thumbUrl);
            const caption =
              node.attrs.caption === undefined
                ? ''
                : `<figcaption>${escapeHtml(node.attrs.caption)}</figcaption>`;
            return `<figure><img src="${source}" width="${item.width}" height="${item.height}" alt="${escapeHtml(item.altText)}" srcset="${thumbnail} 400w, ${source} 1920w" loading="lazy" decoding="async">${caption}</figure>`;
          }
        }
      })
      .join('');
  return renderBlocks(doc.content);
}
