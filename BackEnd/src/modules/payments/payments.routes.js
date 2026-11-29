import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { authorize } from '../../middlewares/authorize.js';
import { validate } from '../../middlewares/validate.js';
import { UserRole } from '../../shared/constants/roles.js';
import {
  listMyPayments,
  listPayments,
  reviewPayment,
  submitPayment,
} from './payments.controller.js';
import {
  listPaymentsQuerySchema,
  reviewPaymentSchema,
  submitPaymentSchema,
} from './payments.validator.js';

export const paymentRoutes = Router();
paymentRoutes.get(
  '/mine',
  authenticate,
  authorize(UserRole.MANAGER),
  listMyPayments,
);
paymentRoutes.post(
  '/subscriptions/:subscriptionId',
  authenticate,
  authorize(UserRole.MANAGER),
  validate(submitPaymentSchema),
  submitPayment,
);
paymentRoutes.use(authenticate, authorize(UserRole.ADMIN));
paymentRoutes.get('/', validate(listPaymentsQuerySchema), listPayments);
paymentRoutes.patch('/:paymentId/review', validate(reviewPaymentSchema), reviewPayment);
