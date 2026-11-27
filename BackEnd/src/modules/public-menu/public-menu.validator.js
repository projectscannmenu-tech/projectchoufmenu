import { z } from 'zod';

export const publicMenuParamsSchema = z.object({
  params: z.object({
    slug: z.string().min(1).max(180),
    tableId: z.string().regex(/^[a-f\d]{24}$/i),
  }),
});
export const publicProductParamsSchema = z.object({
  params: z.object({
    slug: z.string().min(1).max(180),
    productId: z.string().regex(/^[a-f\d]{24}$/i),
  }),
});

