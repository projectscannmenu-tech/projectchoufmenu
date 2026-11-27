import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { authorize, authorizeEstablishmentAccess } from '../../middlewares/authorize.js';
import { validate } from '../../middlewares/validate.js';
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
  productAvailabilitySchema,
  productIdSchema,
  updateProductSchema,
} from './products.validator.js';

export const productRoutes = Router({ mergeParams: true });
productRoutes.use(
  authenticate,
  authorize(UserRole.ADMIN, UserRole.MANAGER),
  authorizeEstablishmentAccess(),
);
productRoutes.get('/', listProducts);
productRoutes.post('/', validate(createProductSchema), createProduct);
productRoutes.patch('/:productId', validate(updateProductSchema), updateProduct);
productRoutes.patch('/:productId/availability', validate(productAvailabilitySchema), updateProductAvailability);
productRoutes.delete('/:productId', validate(productIdSchema), deleteProduct);

