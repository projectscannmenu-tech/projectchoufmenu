import { notImplemented } from '../../shared/utils/not-implemented.js';
import { asyncHandler } from '../../shared/utils/async-handler.js';
import { sendSuccess } from '../../shared/utils/api-response.js';
import { usersService } from './users.service.js';
import { waitersService } from './waiters.service.js';

// --- Admin : gestion des gérants (existant) ---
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

// --- Gérant : gestion des serveurs ---
export const listWaiters = asyncHandler(async (req, res) => {
  const data = await waitersService.list(req.params.establishmentId);
  return sendSuccess(res, { data });
});

export const createWaiter = asyncHandler(async (req, res) => {
  const data = await waitersService.invite(req.user, req.params.establishmentId, req.body);
  return sendSuccess(res, { message: 'Invitation sent', data, statusCode: 201 });
});

export const updateWaiter = asyncHandler(async (req, res) => {
  const data = await waitersService.update(req.params.establishmentId, req.params.userId, req.body);
  return sendSuccess(res, { message: 'Waiter updated', data });
});

export const deleteWaiter = asyncHandler(async (req, res) => {
  await waitersService.remove(req.params.establishmentId, req.params.userId);
  return sendSuccess(res, { message: 'Waiter deleted' });
});

export const revokeInvitation = asyncHandler(async (req, res) => {
  await waitersService.revokeInvitation(req.params.establishmentId, req.params.userId);
  return sendSuccess(res, { message: 'Invitation revoked' });
});

// --- Public : invitation ---
export const getInvitation = asyncHandler(async (req, res) => {
  const data = await waitersService.getInvitation(req.params.token);
  return sendSuccess(res, { data });
});

export const acceptInvitation = asyncHandler(async (req, res) => {
  const data = await waitersService.acceptInvitation(req.params.token, req.body.password);
  return sendSuccess(res, { message: 'Account created', data, statusCode: 201 });
});