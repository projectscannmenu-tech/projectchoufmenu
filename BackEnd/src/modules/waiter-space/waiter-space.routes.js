import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { authorize } from '../../middlewares/authorize.js';
import { validate } from '../../middlewares/validate.js';
import { UserRole } from '../../shared/constants/roles.js';
import { resolveWaiterEstablishment } from './waiter-space.middleware.js';
import {
  acceptMyOrder, getMe, getMyOrder, listMyOrderHistory,
  listMyOrders, listMyOrdersByTable, rejectMyOrder, updateMyOrderStatus,
} from './waiter-space.controller.js';
import {
  waiterListOrdersSchema, waiterOrderIdSchema,
  waiterTableOrdersSchema, waiterUpdateStatusSchema,
} from './waiter-space.validator.js';

export const waiterSpaceRoutes = Router();

waiterSpaceRoutes.use(authenticate, authorize(UserRole.WAITER), resolveWaiterEstablishment);

waiterSpaceRoutes.get('/me', getMe);
waiterSpaceRoutes.get('/orders', validate(waiterListOrdersSchema), listMyOrders);
waiterSpaceRoutes.get('/orders/history', listMyOrderHistory);
waiterSpaceRoutes.get('/orders/tables/:tableId', validate(waiterTableOrdersSchema), listMyOrdersByTable);
waiterSpaceRoutes.get('/orders/:orderId', validate(waiterOrderIdSchema), getMyOrder);
waiterSpaceRoutes.post('/orders/:orderId/accept', validate(waiterOrderIdSchema), acceptMyOrder);
waiterSpaceRoutes.post('/orders/:orderId/reject', validate(waiterOrderIdSchema), rejectMyOrder);
waiterSpaceRoutes.patch('/orders/:orderId/status', validate(waiterUpdateStatusSchema), updateMyOrderStatus);