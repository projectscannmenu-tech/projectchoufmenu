import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { authorize } from '../../middlewares/authorize.js';
import { validate } from '../../middlewares/validate.js';
import { UserRole } from '../../shared/constants/roles.js';
import {
  createPaymentMethod,
  deactivatePaymentMethod,
  listActivePaymentMethods,
  listPaymentMethods,
  updatePaymentMethod,
  updatePaymentMethodStatus,
} from './payment-methods.controller.js';
import {
  createPaymentMethodSchema,
  paymentMethodIdSchema,
  updatePaymentMethodSchema,
  updatePaymentMethodStatusSchema,
} from './payment-methods.validator.js';

export const paymentMethodRoutes = Router();
paymentMethodRoutes.get(
  '/available',
  authenticate,
  authorize(UserRole.MANAGER),
  listActivePaymentMethods,
);
paymentMethodRoutes.use(authenticate, authorize(UserRole.ADMIN));
paymentMethodRoutes.get('/', listPaymentMethods);
paymentMethodRoutes.post('/', validate(createPaymentMethodSchema), createPaymentMethod);
paymentMethodRoutes.patch(
  '/:methodId',
  validate(updatePaymentMethodSchema),
  updatePaymentMethod,
);
paymentMethodRoutes.patch(
  '/:methodId/status',
  validate(updatePaymentMethodStatusSchema),
  updatePaymentMethodStatus,
);
paymentMethodRoutes.delete(
  '/:methodId',
  validate(paymentMethodIdSchema),
  deactivatePaymentMethod,
);
