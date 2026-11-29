import { z } from 'zod';

export const statisticsQuerySchema = z.object({
  query: z.object({
    period: z.enum(['month', 'year']).default('month'),
  }).strict(),
});
