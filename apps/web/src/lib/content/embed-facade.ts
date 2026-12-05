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
        src = `https://www.facebook.com/plugins/${/\/(videos|reel)\//.test(new URL(link.href).pathname) || /^\/watch\/?$/.test(new URL(link.href).pathname) ? 'video' : 'post'}.php?href=${encodeURIComponent(link.href)}`;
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
        src = '';
        break;
    }
    figure.dataset.kind =
      (provider === 'facebook' &&
        /\/reel\//.test(new URL(link.href).pathname)) ||
      (provider === 'instagram' &&
        /\/reel\//.test(new URL(link.href).pathname)) ||
      provider === 'tiktok'
        ? 'vertical'
        : provider === 'youtube' ||
            (provider === 'facebook' &&
              /\/(videos|watch)/.test(new URL(link.href).pathname))
          ? 'video'
          : 'post';
    figure.dataset.platform = provider;
    figure.classList.add('is-enhanced');
    link.textContent = contentText.original;
    const label = document.createElement('span');
    label.textContent = button.textContent;
    button.textContent = '';
    const thumbnail = figure.querySelector('img');
    if (thumbnail) button.appendChild(thumbnail);
    button.appendChild(label);
    const brand = document.createElement('span');
    brand.className = 'embed-brand';
    brand.textContent = names[provider];
    figure.insertBefore(brand, figure.firstChild);
    const activate = () => {
      if (provider === 'x') {
        figure.classList.add('is-active');
        link.textContent = contentText.open(names[provider]);
        const target = document.createElement('div');
        target.className = 'embed-widget';
        button.replaceWith(target);
        const fail = () => {
          const icon = document.createElementNS(
            'http://www.w3.org/2000/svg',
            'svg',
          );
          icon.setAttribute('viewBox', '0 0 24 24');
          icon.setAttribute('aria-hidden', 'true');
          icon.classList.add('embed-error-icon');
          const symbol = document.createElementNS(
            'http://www.w3.org/2000/svg',
            'path',
          );
          symbol.setAttribute('d', 'M12 3 2 21h20L12 3zm0 6v5m0 3v1');
          symbol.setAttribute('fill', 'none');
          symbol.setAttribute('stroke', 'currentColor');
          icon.appendChild(symbol);
          target.textContent = contentText.widgetError;
          target.insertBefore(icon, target.firstChild);
          target.setAttribute('role', 'status');
        };
        const load = () => {
          const twitter = (
            window as Window & {
              twttr?: {
                widgets: {
                  createTweet: (
                    id: string,
                    target: HTMLElement,
                  ) => Promise<HTMLElement | undefined>;
                };
              };
            }
          ).twttr;
          if (!twitter?.widgets) return fail();
          void twitter.widgets
            .createTweet(id, target)
            .then((widget) => {
              if (!widget) fail();
              else widget.focus();
            })
            .catch(fail);
        };
        const script = document.createElement('script');
        script.src = 'https://platform.twitter.com/widgets.js';
        script.onload = load;
        script.onerror = fail;
        document.head.appendChild(script);
        return;
      }
      const frame = document.createElement('iframe');
      frame.title = contentText.frame(names[provider]);
      frame.loading = 'lazy';
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.allow =
        provider === 'youtube' ? 'encrypted-media; picture-in-picture' : '';
      frame.src = src;
      figure.classList.add('is-active');
      figure.querySelector('img')?.remove();
      const frameBox = document.createElement('div');
      frameBox.className = 'embed-frame';
      frameBox.appendChild(frame);
      button.replaceWith(frameBox);
      link.textContent = contentText.open(names[provider]);
      frame.focus();
    };
    button.addEventListener('click', activate, { once: true });
    cleanups.push(() => button.removeEventListener('click', activate));
  }
  return { destroy: () => cleanups.forEach((cleanup) => cleanup()) };
}
