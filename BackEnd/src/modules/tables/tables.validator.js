import { z } from 'zod';

const objectId = z.string().regex(/^[a-f\d]{24}$/i);
export const createTableSchema = z.object({
  params: z.object({ establishmentId: objectId }),
  body: z.object({ tableNumber: z.string().trim().min(1).max(40) }).strict(),
});
export const updateTableSchema = z.object({
  params: z.object({ establishmentId: objectId, tableId: objectId }),
  body: z.object({ tableNumber: z.string().trim().min(1).max(40) }).strict(),
});
export const tableIdSchema = z.object({
  params: z.object({ establishmentId: objectId, tableId: objectId }),
});

