import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { authorize, authorizeEstablishmentAccess } from '../../middlewares/authorize.js';
import { validate } from '../../middlewares/validate.js';
import { requireActiveSubscription } from '../../middlewares/require-active-subscription.js';
import { UserRole } from '../../shared/constants/roles.js';
import {
  createWaiter,
  deleteUser,
  deleteWaiter,
  getManagerDetails,
  listManagers,
  listWaiters,
  updateUserStatus,
  updateWaiter,
} from './users.controller.js';
import {
  createWaiterSchema,
  listManagersQuerySchema,
  managerIdSchema,
  updateUserStatusSchema,
  updateWaiterSchema,
} from './users.validator.js';

export const userRoutes = Router();
userRoutes.use(authenticate, authorize(UserRole.ADMIN));
userRoutes.get('/managers', validate(listManagersQuerySchema), listManagers);
userRoutes.get('/managers/:userId', validate(managerIdSchema), getManagerDetails);
userRoutes.patch('/:userId/status', validate(updateUserStatusSchema), updateUserStatus);
userRoutes.delete('/:userId', validate(managerIdSchema), deleteUser);

export const waiterRoutes = Router({ mergeParams: true });
waiterRoutes.use(
  authenticate,
  authorize(UserRole.MANAGER),
  authorizeEstablishmentAccess(),
  requireActiveSubscription,
);
waiterRoutes.get('/', listWaiters);
waiterRoutes.post('/', validate(createWaiterSchema), createWaiter);
waiterRoutes.patch('/:userId', validate(updateWaiterSchema), updateWaiter);
waiterRoutes.delete('/:userId', validate(managerIdSchema), deleteWaiter);

