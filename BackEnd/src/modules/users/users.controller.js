import { notImplemented } from '../../shared/utils/not-implemented.js';
import { asyncHandler } from '../../shared/utils/async-handler.js';
import { sendSuccess } from '../../shared/utils/api-response.js';
import { usersService } from './users.service.js';

export const listManagers = asyncHandler(async (_req, res) => {
  const data = await usersService.listManagers();
  return sendSuccess(res, { data });
});
export const getManagerDetails = notImplemented('Manager details');
export const updateUserStatus = asyncHandler(async (req, res) => {
  const data = await usersService.updateManagerStatus(req.params.userId, req.body.status);
  return sendSuccess(res, { message: 'Manager account status updated', data });
});
export const deleteUser = notImplemented('User deletion');
export const listWaiters = notImplemented('Waiter account management');
export const createWaiter = notImplemented('Waiter account management');
export const updateWaiter = notImplemented('Waiter account management');
export const deleteWaiter = notImplemented('Waiter account management');

