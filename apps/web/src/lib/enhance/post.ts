import { embedFacade } from '../content/embed-facade';
import { publicPostText as t } from '@fo/shared/ui-text/public-post';

for (const reading of document.querySelectorAll<HTMLElement>('.reading'))
  embedFacade(reading);
const section = document.querySelector<HTMLElement>('[data-post-share]');
if (section) {
  const copy = section.querySelector<HTMLButtonElement>('[data-copy]');
  const share = section.querySelector<HTMLButtonElement>('[data-share]');
  const status = section.querySelector<HTMLElement>('[role="status"]');
  const url = section.dataset.url ?? '';
  const title = section.dataset.title ?? '';
  if (copy && status) {
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(url);
        status.textContent = t.copied;
      } catch {
        status.textContent = t.copyError;
      }
    });
  }
  if (share && typeof navigator.share === 'function') {
    share.hidden = false;
    share.addEventListener('click', () => {
      void navigator.share({ title, url }).catch(() => {});
    });
  }
}
