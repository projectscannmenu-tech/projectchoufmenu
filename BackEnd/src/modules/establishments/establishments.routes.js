import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { authorize } from '../../middlewares/authorize.js';
import { validate } from '../../middlewares/validate.js';
import { UserRole } from '../../shared/constants/roles.js';
import {
  listAdminEstablishments,
  createEstablishment,
  listEstablishments,
  updateEstablishment,
} from './establishments.controller.js';
import {
  adminEstablishmentsQuerySchema,
  createEstablishmentSchema,
  updateEstablishmentSchema,
} from './establishments.validator.js';

export const adminEstablishmentRoutes = Router();
adminEstablishmentRoutes.use(authenticate, authorize(UserRole.ADMIN));
adminEstablishmentRoutes.get(
  '/',
  validate(adminEstablishmentsQuerySchema),
  listAdminEstablishments,
);

export const establishmentRoutes = Router();

establishmentRoutes.get(
  '/',
  authenticate,
  authorize(UserRole.MANAGER),
  listEstablishments,
);
establishmentRoutes.post(
  '/',
  authenticate,
  authorize(UserRole.MANAGER),
  validate(createEstablishmentSchema),
  createEstablishment,
);
establishmentRoutes.patch(
  '/:establishmentId',
  authenticate,
  authorize(UserRole.MANAGER),
  validate(updateEstablishmentSchema),
  updateEstablishment,
);

