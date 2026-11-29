import { asyncHandler } from '../../shared/utils/async-handler.js';
import { sendSuccess } from '../../shared/utils/api-response.js';
import { usersService } from './users.service.js';

export const listManagers = asyncHandler(async (req, res) => {
  const data = await usersService.listManagers(req.validated.query);
  return sendSuccess(res, { data });
});
export const getManagerDetails = asyncHandler(async (req, res) => {
  const data = await usersService.getManagerDetails(req.params.userId);
  return sendSuccess(res, { data });
});
export const updateUserStatus = asyncHandler(async (req, res) => {
  const data = await usersService.updateManagerStatus(req.params.userId, req.body.status);
  return sendSuccess(res, { message: 'Manager account status updated', data });
});
export const deleteUser = asyncHandler(async (req, res) => {
  const data = await usersService.disableManager(req.params.userId);
  return sendSuccess(res, { message: 'Manager account disabled', data });
});
export const listWaiters = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    data: await usersService.listWaiters(req.params.establishmentId),
  })
));

export const createWaiter = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    statusCode: 201,
    message: 'Waiter account created',
    data: await usersService.createWaiter(req.params.establishmentId, req.body),
  })
));

export const updateWaiter = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    message: 'Waiter account updated',
    data: await usersService.updateWaiter(
      req.params.establishmentId,
      req.params.userId,
      req.body,
    ),
  })
));

export const deleteWaiter = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    message: 'Waiter account disabled',
    data: await usersService.disableWaiter(req.params.establishmentId, req.params.userId),
  })
));

