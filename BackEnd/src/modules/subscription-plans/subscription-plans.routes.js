import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { authorize } from '../../middlewares/authorize.js';
import { validate } from '../../middlewares/validate.js';
import { UserRole } from '../../shared/constants/roles.js';
import {
  createPlan,
  deletePlan,
  listAvailablePlans,
  listPlans,
  updatePlan,
  listPublicPlans,
} from './subscription-plans.controller.js';
import {
  createPlanSchema,
  planIdSchema,
  updatePlanSchema,
} from './subscription-plans.validator.js';

export const subscriptionPlanRoutes = Router();
subscriptionPlanRoutes.get(
  '/available',
  authenticate,
  authorize(UserRole.MANAGER),
  listAvailablePlans,
);
subscriptionPlanRoutes.use(authenticate, authorize(UserRole.ADMIN));
subscriptionPlanRoutes.get('/', listPlans);
subscriptionPlanRoutes.post('/', validate(createPlanSchema), createPlan);
subscriptionPlanRoutes.patch('/:planId', validate(updatePlanSchema), updatePlan);
subscriptionPlanRoutes.delete('/:planId', validate(planIdSchema), deletePlan);

// subscription-plans.routes.js
export const publicPlanRoutes = Router();
publicPlanRoutes.get('/', listPublicPlans);