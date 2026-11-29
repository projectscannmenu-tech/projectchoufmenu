import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { authorize, authorizeEstablishmentAccess } from '../../middlewares/authorize.js';
import { validate } from '../../middlewares/validate.js';
import { UserRole } from '../../shared/constants/roles.js';
import { search } from './search.controller.js';
import { searchSchema } from './search.validator.js';

export const searchRoutes = Router({ mergeParams: true });
searchRoutes.use(
  authenticate,
  authorize(UserRole.ADMIN, UserRole.MANAGER),
  authorizeEstablishmentAccess(),
);
searchRoutes.get('/', validate(searchSchema), search);