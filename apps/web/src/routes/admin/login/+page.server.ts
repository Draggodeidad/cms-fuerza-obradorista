import { env } from 'cloudflare:workers';
import { redirect } from '@sveltejs/kit';
import { nextStep, safeRedirectTo } from '$lib/session/next-step';
import { readSession } from '$lib/session/read-session';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ fetch, url }) => {
  const user = await readSession(fetch);
  if (user) {
    const step = nextStep(user);
    redirect(
      302,
      step === 'ok' ? safeRedirectTo(url.searchParams.get('redirectTo')) : step,
    );
  }
  return { turnstileSiteKey: env.TURNSTILE_SITE_KEY };
};
