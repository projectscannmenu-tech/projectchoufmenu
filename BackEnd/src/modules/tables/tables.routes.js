import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { authorize, authorizeEstablishmentAccess } from '../../middlewares/authorize.js';
import { validate } from '../../middlewares/validate.js';
import { requireActiveSubscription } from '../../middlewares/require-active-subscription.js';
import { UserRole } from '../../shared/constants/roles.js';
import {
  createTable,
  deleteTable,
  generateTableQrCode,
  listTables,
  updateTable,
} from './tables.controller.js';
import {
  createTableSchema,
  tableIdSchema,
  updateTableSchema,
} from './tables.validator.js';

export const tableRoutes = Router({ mergeParams: true });
tableRoutes.use(
  authenticate,
  authorize(UserRole.ADMIN, UserRole.MANAGER),
  authorizeEstablishmentAccess(),
  requireActiveSubscription,
);
tableRoutes.get('/', listTables);
tableRoutes.post('/', validate(createTableSchema), createTable);
tableRoutes.patch('/:tableId', validate(updateTableSchema), updateTable);
tableRoutes.delete('/:tableId', validate(tableIdSchema), deleteTable);
tableRoutes.get('/:tableId/qr', validate(tableIdSchema), generateTableQrCode);

