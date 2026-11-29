import { asyncHandler } from '../../shared/utils/async-handler.js';
import { sendSuccess } from '../../shared/utils/api-response.js';
import { ordersService } from './orders.service.js';

export const createOrder = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    statusCode: 201,
    message: 'Order submitted',
    data: await ordersService.createPublic(req.body),
  })
));

export const listOrders = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    data: await ordersService.list(req.params.establishmentId, req.validated?.query ?? {}),
  })
));

export const getOrder = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    data: await ordersService.get(req.params.establishmentId, req.params.orderId),
  })
));

export const listOrdersByTable = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    data: await ordersService.listByTable(
      req.params.establishmentId,
      req.params.tableId,
    ),
  })
));

export const listOrderHistory = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    data: await ordersService.history(req.params.establishmentId),
  })
));

export const acceptOrder = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    message: 'Order accepted',
    data: await ordersService.accept(
      req.params.establishmentId,
      req.params.orderId,
      req.user,
    ),
  })
));

export const rejectOrder = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    message: 'Order rejected',
    data: await ordersService.reject(req.params.establishmentId, req.params.orderId),
  })
));

export const updateOrderStatus = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    message: 'Order status updated',
    data: await ordersService.updateStatus(
      req.params.establishmentId,
      req.params.orderId,
      req.body.status,
    ),
  })
));

