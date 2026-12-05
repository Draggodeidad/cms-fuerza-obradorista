import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';
export const load: LayoutServerLoad = async ({ parent }) => {
  const { step } = await parent();
  if (step !== 'ok') redirect(302, step);
};
