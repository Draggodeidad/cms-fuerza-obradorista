import { redirect } from '@sveltejs/kit';
import { nextStep } from '$lib/session/next-step';
import { readSession } from '$lib/session/read-session';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ fetch, url, untrack }) => {
  const user = await readSession(fetch);
  const step = nextStep(user);
  if (!user)
    redirect(
      302,
      `/admin/login?redirectTo=${encodeURIComponent(untrack(() => url.pathname + url.search))}`,
    );
  return { user, step };
};
