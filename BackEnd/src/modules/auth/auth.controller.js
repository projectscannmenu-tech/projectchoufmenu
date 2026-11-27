import { authService } from './auth.service.js';
import { sendSuccess } from '../../shared/utils/api-response.js';
import { asyncHandler } from '../../shared/utils/async-handler.js';

export const registerManager = asyncHandler(async (req, res) => {
  const data = await authService.registerManager(req.body);
  return sendSuccess(res, { message: 'Manager account registered and awaiting approval', data, statusCode: 201 });
});

export const login = asyncHandler(async (req, res) => {
  const data = await authService.login(req.body);
  return sendSuccess(res, { message: 'Login successful', data });
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  return sendSuccess(res, { data: req.user });
});

