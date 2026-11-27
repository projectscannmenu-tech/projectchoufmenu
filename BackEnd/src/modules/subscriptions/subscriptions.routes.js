import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { authorize } from '../../middlewares/authorize.js';
import { validate } from '../../middlewares/validate.js';
import { UserRole } from '../../shared/constants/roles.js';
import {
  listSubscriptions,
  updateSubscriptionStatus,
} from './subscriptions.controller.js';
import { updateSubscriptionStatusSchema } from './subscriptions.validator.js';

export const subscriptionRoutes = Router();
subscriptionRoutes.use(authenticate, authorize(UserRole.ADMIN));
subscriptionRoutes.get('/', listSubscriptions);
subscriptionRoutes.patch('/:subscriptionId/status', validate(updateSubscriptionStatusSchema), updateSubscriptionStatus);

