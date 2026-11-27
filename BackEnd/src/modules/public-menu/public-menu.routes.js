import { Router } from 'express';
import { validate } from '../../middlewares/validate.js';
import { getPublicProduct, getTableMenu } from './public-menu.controller.js';
import {
  publicMenuParamsSchema,
  publicProductParamsSchema,
} from './public-menu.validator.js';

export const publicMenuRoutes = Router();
publicMenuRoutes.get(
  '/:slug/tables/:tableId/menu',
  validate(publicMenuParamsSchema),
  getTableMenu,
);
publicMenuRoutes.get(
  '/:slug/products/:productId',
  validate(publicProductParamsSchema),
  getPublicProduct,
);

