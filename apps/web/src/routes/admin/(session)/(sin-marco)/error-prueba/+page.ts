import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';

export const load: PageLoad = () => error(import.meta.env.DEV ? 500 : 404);
