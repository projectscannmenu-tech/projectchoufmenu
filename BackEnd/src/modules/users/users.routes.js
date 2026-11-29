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

import { rateLimit } from 'express-rate-limit'; // npm i express-rate-limit
import {
  acceptInvitation, getInvitation, revokeInvitation, /* + les imports existants */
} from './users.controller.js';
import {
  acceptInvitationSchema, invitationTokenSchema, waiterIdSchema, /* + existants */
} from './users.validator.js';

export const userRoutes = Router();
userRoutes.use(authenticate, authorize(UserRole.ADMIN));
userRoutes.get('/managers', validate(listManagersQuerySchema), listManagers);
userRoutes.get('/managers/:userId', validate(managerIdSchema), getManagerDetails);
userRoutes.patch('/:userId/status', validate(updateUserStatusSchema), updateUserStatus);
userRoutes.delete('/:userId', validate(managerIdSchema), deleteUser);



export const waiterRoutes = Router({ mergeParams: true });
waiterRoutes.use(authenticate, authorize(UserRole.MANAGER), authorizeEstablishmentAccess());
waiterRoutes.get('/', listWaiters);
waiterRoutes.post('/', validate(createWaiterSchema), createWaiter);
waiterRoutes.patch('/:userId', validate(updateWaiterSchema), updateWaiter);
waiterRoutes.delete('/:userId', validate(waiterIdSchema), deleteWaiter);
waiterRoutes.delete('/invitations/:userId', validate(waiterIdSchema), revokeInvitation);

// Public : le serveur invité n'a pas encore de compte
const inviteLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20 });
export const invitationRoutes = Router();
invitationRoutes.use(inviteLimiter);
invitationRoutes.get('/:token', validate(invitationTokenSchema), getInvitation);
invitationRoutes.post('/:token/accept', validate(acceptInvitationSchema), acceptInvitation);

