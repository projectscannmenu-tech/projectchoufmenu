import { z } from 'zod';
import { OrderStatus } from '../../shared/constants/statuses.js';

const objectId = z.string().regex(/^[a-f\d]{24}$/i);
export const createOrderSchema = z.object({
  body: z.object({
    tableId: objectId,
    items: z.array(z.object({
      productId: objectId,
      quantity: z.number().int().positive(),
    }).strict()).min(1).refine(
      (items) => new Set(items.map((item) => item.productId)).size === items.length,
      'Each product may only appear once',
    ),
  }).strict(),
});
export const listOrdersQuerySchema = z.object({
  params: z.object({ establishmentId: objectId }),
  query: z.object({
    status: z.enum(Object.values(OrderStatus)).optional(),
    tableId: objectId.optional(),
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

