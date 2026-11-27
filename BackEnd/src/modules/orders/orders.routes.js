import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { authorize, authorizeEstablishmentAccess } from '../../middlewares/authorize.js';
import { validate } from '../../middlewares/validate.js';
import { UserRole } from '../../shared/constants/roles.js';
import {
  acceptOrder,
  createOrder,
  getOrder,
  listOrderHistory,
  listOrders,
  listOrdersByTable,
  rejectOrder,
  updateOrderStatus,
} from './orders.controller.js';
import {
  createOrderSchema,
  orderIdSchema,
  tableOrderSchema,
  updateOrderStatusSchema,
} from './orders.validator.js';

export const publicOrderRoutes = Router();
publicOrderRoutes.post('/', validate(createOrderSchema), createOrder);

export const orderRoutes = Router({ mergeParams: true });
orderRoutes.use(
  authenticate,
  authorize(UserRole.ADMIN, UserRole.MANAGER, UserRole.WAITER),
  authorizeEstablishmentAccess(),
);
orderRoutes.get('/', listOrders);
orderRoutes.get('/history', listOrderHistory);
orderRoutes.get('/tables/:tableId', validate(tableOrderSchema), listOrdersByTable);
orderRoutes.get('/:orderId', validate(orderIdSchema), getOrder);
orderRoutes.post('/:orderId/accept', validate(orderIdSchema), acceptOrder);
orderRoutes.post('/:orderId/reject', validate(orderIdSchema), rejectOrder);
orderRoutes.patch('/:orderId/status', validate(updateOrderStatusSchema), updateOrderStatus);

