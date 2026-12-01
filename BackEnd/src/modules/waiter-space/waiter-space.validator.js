import { z } from 'zod';
import { OrderStatus } from '../../shared/constants/statuses.js';

const objectId = z.string().regex(/^[a-f\d]{24}$/i);

export const waiterListOrdersSchema = z.object({
  query: z.object({
    status: z.enum(Object.values(OrderStatus)).optional(),
    tableId: objectId.optional(),
  }).strict(),
});

export const waiterOrderIdSchema = z.object({
  params: z.object({ orderId: objectId }),
});

export const waiterTableOrdersSchema = z.object({
  params: z.object({ tableId: objectId }),
});

export const waiterUpdateStatusSchema = z.object({
  params: z.object({ orderId: objectId }),
  body: z.object({ status: z.enum(Object.values(OrderStatus)) }).strict(),
});