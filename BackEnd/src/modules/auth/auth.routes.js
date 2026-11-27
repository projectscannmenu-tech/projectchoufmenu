import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { validate } from '../../middlewares/validate.js';
import { getCurrentUser, login, registerManager } from './auth.controller.js';
import { loginSchema, registerSchema } from './auth.validator.js';

export const authRoutes = Router();

authRoutes.post('/register', validate(registerSchema), registerManager);
authRoutes.post('/login', validate(loginSchema), login);
authRoutes.get('/me', authenticate, getCurrentUser);

