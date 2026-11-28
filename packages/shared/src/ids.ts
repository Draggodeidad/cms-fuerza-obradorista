import { z } from 'zod';

// Better Auth generates its own identifiers; do not validate those as UUID v7.
export { uuidv7 } from 'uuidv7';
export const uuidSchema = z.uuidv7();
