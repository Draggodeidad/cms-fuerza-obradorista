import { contentText } from '@fo/shared/ui-text/content';

type Provider = 'youtube' | 'facebook' | 'instagram' | 'tiktok' | 'x';
const names: Record<Provider, string> = {
  youtube: 'YouTube',
  facebook: 'Facebook',
  instagram: 'Instagram',
  tiktok: 'TikTok',
  x: 'X',
};

/** Progressive enhancement for the sanitized server-rendered figures. */
export function embedFacade(node: HTMLElement) {
  const cleanups: (() => void)[] = [];
  for (const figure of node.querySelectorAll<HTMLElement>(
    'figure.embed-facade',
  )) {
    const button = figure.querySelector<HTMLButtonElement>(
      'button[data-provider][data-id]',
    );
    const link = figure.querySelector<HTMLAnchorElement>('a[href]');
    if (!button || !link) continue;
    const provider = button.dataset.provider as Provider;
    const id = button.dataset.id ?? '';
    if (!(provider in names) || !/^[\w-]+$/.test(id)) continue;
    let src: string;
    switch (provider) {
      case 'youtube':
        src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}`;
        break;
      case 'facebook':
        src = `https://www.facebook.com/plugins/post.php?href=${encodeURIComponent(link.href)}`;
        break;
      case 'instagram': {
        const kind =
          /^\/(p|reel|tv)\//.exec(new URL(link.href).pathname)?.[1] ?? 'p';
        src = `https://www.instagram.com/${kind}/${encodeURIComponent(id)}/embed/`;
        break;
      }
      case 'tiktok':
        src = `https://www.tiktok.com/embed/v2/${encodeURIComponent(id)}`;
        break;
      case 'x':
        src = `https://platform.twitter.com/embed/Tweet.html?id=${encodeURIComponent(id)}`;
        break;
    }
    figure.classList.add('is-enhanced');
    const activate = () => {
      const frame = document.createElement('iframe');
      frame.title = contentText.frame(names[provider]);
      frame.loading = 'lazy';
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.allow =
        provider === 'youtube' ? 'encrypted-media; picture-in-picture' : '';
      frame.src = src;
      figure.classList.add('is-active');
      figure.querySelector('img')?.remove();
      button.replaceWith(frame);
      link.textContent = contentText.open(names[provider]);
      frame.focus();
    };
    button.addEventListener('click', activate, { once: true });
    cleanups.push(() => button.removeEventListener('click', activate));
  }
  return { destroy: () => cleanups.forEach((cleanup) => cleanup()) };
}
