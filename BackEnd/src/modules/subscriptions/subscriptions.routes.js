import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { authorize } from '../../middlewares/authorize.js';
import { validate } from '../../middlewares/validate.js';
import { UserRole } from '../../shared/constants/roles.js';
import {
  createManagerSubscription,
  getSubscriptionDetails,
  listMySubscriptions,
  listSubscriptions,
  requestSubscriptionRenewal,
  updateSubscriptionPlan,
  updateSubscriptionStatus,
} from './subscriptions.controller.js';
import {
  createManagerSubscriptionSchema,
  listSubscriptionsQuerySchema,
  requestRenewalSchema,
  subscriptionIdSchema,
  updateSubscriptionPlanSchema,
  updateSubscriptionStatusSchema,
} from './subscriptions.validator.js';

export const subscriptionRoutes = Router();
subscriptionRoutes.get(
  '/mine',
  authenticate,
  authorize(UserRole.MANAGER),
  listMySubscriptions,
);
subscriptionRoutes.post(
  '/mine',
  authenticate,
  authorize(UserRole.MANAGER),
  validate(createManagerSubscriptionSchema),
  createManagerSubscription,
);
subscriptionRoutes.post(
  '/mine/:subscriptionId/renewals',
  authenticate,
  authorize(UserRole.MANAGER),
  validate(requestRenewalSchema),
  requestSubscriptionRenewal,
);
subscriptionRoutes.use(authenticate, authorize(UserRole.ADMIN));
subscriptionRoutes.get('/', validate(listSubscriptionsQuerySchema), listSubscriptions);
subscriptionRoutes.get('/:subscriptionId', validate(subscriptionIdSchema), getSubscriptionDetails);
subscriptionRoutes.patch('/:subscriptionId/status', validate(updateSubscriptionStatusSchema), updateSubscriptionStatus);
subscriptionRoutes.patch('/:subscriptionId/plan', validate(updateSubscriptionPlanSchema), updateSubscriptionPlan);

