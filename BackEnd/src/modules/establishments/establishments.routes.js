import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { authorize } from '../../middlewares/authorize.js';
import { validate } from '../../middlewares/validate.js';
import { uploadImage } from '../../middlewares/upload.js';
import { UserRole } from '../../shared/constants/roles.js';
import {
  createEstablishment,
  listEstablishments,
  uploadEstablishmentImage,
  updateEstablishment,
} from './establishments.controller.js';
import {
  createEstablishmentSchema,
  updateEstablishmentSchema,
} from './establishments.validator.js';

export const establishmentRoutes = Router();

establishmentRoutes.use(authenticate, authorize(UserRole.MANAGER));
establishmentRoutes.get('/', listEstablishments);
establishmentRoutes.post('/images', uploadImage, uploadEstablishmentImage);
establishmentRoutes.post('/', validate(createEstablishmentSchema), createEstablishment);
establishmentRoutes.patch(
  '/:establishmentId',
  validate(updateEstablishmentSchema),
  updateEstablishment,
);

