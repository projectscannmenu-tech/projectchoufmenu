import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { authorize } from '../../middlewares/authorize.js';
import { validate } from '../../middlewares/validate.js';
import { uploadImage } from '../../middlewares/upload.js';
import { UserRole } from '../../shared/constants/roles.js';
import {
  listAdminEstablishments,
  createEstablishment,
  listEstablishments,
  uploadEstablishmentImage,
  updateEstablishment,
  deleteEstablishment,
  
} from './establishments.controller.js';
import {
  adminEstablishmentsQuerySchema,
  createEstablishmentSchema,
  updateEstablishmentSchema,establishmentIdSchema
} from './establishments.validator.js';

export const adminEstablishmentRoutes = Router();
adminEstablishmentRoutes.use(authenticate, authorize(UserRole.ADMIN));
adminEstablishmentRoutes.get(
  '/',
  validate(adminEstablishmentsQuerySchema),
  listAdminEstablishments,
);

export const establishmentRoutes = Router();

establishmentRoutes.use(authenticate, authorize(UserRole.MANAGER));
establishmentRoutes.get('/', listEstablishments);
establishmentRoutes.post('/images', uploadImage, uploadEstablishmentImage);
establishmentRoutes.post('/', validate(createEstablishmentSchema), createEstablishment);
establishmentRoutes.patch(
  '/:establishmentId',
  authenticate,
  authorize(UserRole.MANAGER),
  validate(updateEstablishmentSchema),
  updateEstablishment,
);
establishmentRoutes.delete(
  '/:establishmentId',
  validate(establishmentIdSchema),
  deleteEstablishment,
);

