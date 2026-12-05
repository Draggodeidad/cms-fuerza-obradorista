import { env } from 'cloudflare:workers';
import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
export const load: PageServerLoad = async ({ parent }) => {
  const { step } = await parent();
  if (step !== '/admin/cuenta/contrasena')
    redirect(302, step === 'ok' ? '/admin' : step);
  return { turnstileSiteKey: env.TURNSTILE_SITE_KEY };
};
