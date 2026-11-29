import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { authorize, authorizeEstablishmentAccess } from '../../middlewares/authorize.js';
import { validate } from '../../middlewares/validate.js';
import { requireActiveSubscription } from '../../middlewares/require-active-subscription.js';
import { UserRole } from '../../shared/constants/roles.js';
import {
  createProduct,
  deleteProduct,
  listProducts,
  updateProduct,
  updateProductAvailability,
} from './products.controller.js';
import {
  createProductSchema,
  listProductsSchema,
  productAvailabilitySchema,
  productIdSchema,
  updateProductSchema,
} from './products.validator.js';

export const productRoutes = Router({ mergeParams: true });
productRoutes.use(
  authenticate,
  authorize(UserRole.ADMIN, UserRole.MANAGER),
  authorizeEstablishmentAccess(),
  requireActiveSubscription,
);
productRoutes.get('/', validate(listProductsSchema), listProducts);
productRoutes.post('/', validate(createProductSchema), createProduct);
productRoutes.patch('/:productId', validate(updateProductSchema), updateProduct);
productRoutes.patch('/:productId/availability', validate(productAvailabilitySchema), updateProductAvailability);
productRoutes.delete('/:productId', validate(productIdSchema), deleteProduct);

