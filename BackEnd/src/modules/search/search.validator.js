import { z } from 'zod';

const objectId = z.string().regex(/^[a-f\d]{24}$/i);

export const searchSchema = z.object({
  params: z.object({ establishmentId: objectId }),
  query: z.object({
    q: z.string().trim().min(2).max(60),
  }),
});