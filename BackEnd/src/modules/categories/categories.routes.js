import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { authorize, authorizeEstablishmentAccess } from '../../middlewares/authorize.js';
import { validate } from '../../middlewares/validate.js';
import { requireActiveSubscription } from '../../middlewares/require-active-subscription.js';
import { UserRole } from '../../shared/constants/roles.js';
import {
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory,
} from './categories.controller.js';
import {
  categoryIdSchema,
  createCategorySchema,
  updateCategorySchema,
} from './categories.validator.js';

export const categoryRoutes = Router({ mergeParams: true });
categoryRoutes.use(
  authenticate,
  authorize(UserRole.ADMIN, UserRole.MANAGER),
  authorizeEstablishmentAccess(),
  requireActiveSubscription,
);
categoryRoutes.get('/', listCategories);
categoryRoutes.post('/', validate(createCategorySchema), createCategory);
categoryRoutes.patch('/:categoryId', validate(updateCategorySchema), updateCategory);
categoryRoutes.delete('/:categoryId', validate(categoryIdSchema), deleteCategory);

