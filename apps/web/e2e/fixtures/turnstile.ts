import type { Page } from '@playwright/test';

export async function mockTurnstile(page: Page): Promise<void> {
  await page.route(
    'https://challenges.cloudflare.com/turnstile/v0/api.js*',
    (route) =>
      route.fulfill({
        contentType: 'application/javascript',
        body: `(()=>{const widgets=new Map();let next=0;const token='XXXX.DUMMY.TOKEN.XXXX';function deliver(id){const w=widgets.get(id);if(w){w.response=token;setTimeout(()=>{if(widgets.has(id))w.options.callback?.(token)},0)}}window.turnstile={ready(cb){setTimeout(cb,0)},render(element,options={}){const id='demo-'+ ++next;widgets.set(id,{options,response:''});setTimeout(()=>deliver(id),0);return id},getResponse(id){return widgets.get(id)?.response||''},reset(id){const w=widgets.get(id);if(w){w.response='';setTimeout(()=>deliver(id),0)}},remove(id){widgets.delete(id)},execute(id){setTimeout(()=>deliver(id),0)},isExpired(){return false}}})();`,
      }),
  );
}
