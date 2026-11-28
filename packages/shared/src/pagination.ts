import { z } from 'zod';
import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from './limits';

// Query strings and already parsed numbers are accepted; booleans/null are not.
const queryInteger = (max = Number.MAX_SAFE_INTEGER) =>
  z
    .union([z.string(), z.number()])
    .pipe(z.coerce.number<string | number>().int().min(1).max(max));

export const paginationQuerySchema = z.object({
  page: queryInteger().default(1),
  pageSize: queryInteger(MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE),
});

export type PaginationQuery = z.infer<typeof paginationQuerySchema>;

export interface PaginatedResponse<Item> {
  items: Item[];
  page: number;
  pageSize: number;
  total: number;
}

export function paginatedResponseSchema<ItemSchema extends z.ZodType>(
  itemSchema: ItemSchema,
) {
  return z.object({
    items: z.array(itemSchema),
    page: z.number().int().min(1),
    pageSize: z.number().int().min(1).max(MAX_PAGE_SIZE),
    total: z.number().int().min(0),
  });
}
