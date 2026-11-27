import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { authorize } from '../../middlewares/authorize.js';
import { UserRole } from '../../shared/constants/roles.js';
import { getDashboard } from './dashboard.controller.js';

export const dashboardRoutes = Router();
dashboardRoutes.get('/', authenticate, authorize(UserRole.ADMIN), getDashboard);

