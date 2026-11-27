import { z } from 'zod';
import { OrderStatus } from '../../shared/constants/statuses.js';

const objectId = z.string().regex(/^[a-f\d]{24}$/i);
export const createOrderSchema = z.object({
  body: z.object({
    tableId: objectId,
    items: z.array(z.object({
      productId: objectId,
      quantity: z.number().int().positive(),
    }).strict()).min(1),
  }).strict(),
});
export const orderIdSchema = z.object({
  params: z.object({ establishmentId: objectId, orderId: objectId }),
});
export const updateOrderStatusSchema = z.object({
  params: z.object({ establishmentId: objectId, orderId: objectId }),
  body: z.object({ status: z.enum(Object.values(OrderStatus)) }).strict(),
});
export const tableOrderSchema = z.object({
  params: z.object({ establishmentId: objectId, tableId: objectId }),
});

