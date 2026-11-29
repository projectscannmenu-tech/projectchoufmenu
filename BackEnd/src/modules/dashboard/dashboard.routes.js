import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { authorize } from '../../middlewares/authorize.js';
import { validate } from '../../middlewares/validate.js';
import { UserRole } from '../../shared/constants/roles.js';
import { getDashboard, getStatistics } from './dashboard.controller.js';
import { statisticsQuerySchema } from './dashboard.validator.js';

export const dashboardRoutes = Router();
dashboardRoutes.get('/', authenticate, authorize(UserRole.ADMIN), getDashboard);
dashboardRoutes.get(
  '/statistics',
  authenticate,
  authorize(UserRole.ADMIN),
  validate(statisticsQuerySchema),
  getStatistics,
);

