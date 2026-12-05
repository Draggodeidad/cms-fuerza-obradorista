import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
  if (!import.meta.env.DEV) error(404);
  error(500, 'T06 private diagnostic');
};
