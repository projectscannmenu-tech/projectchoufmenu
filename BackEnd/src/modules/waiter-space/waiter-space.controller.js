import { asyncHandler } from '../../shared/utils/async-handler.js';
import { sendSuccess } from '../../shared/utils/api-response.js';
import { ordersService } from '../orders/orders.service.js';

export const getMe = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    data: {
      user: {
        id: req.user.id,
        fullName: req.user.fullName,
        email: req.user.email,
        role: req.user.role,
      },
      establishment: {
        id: req.waiterEstablishmentId,
        name: req.establishment.name,
        type: req.establishment.type,
        logoUrl: req.establishment.logoUrl,
      },
    },
  })
));

export const listMyOrders = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    data: await ordersService.list(req.waiterEstablishmentId, req.validated?.query ?? {}),
  })
));

export const listMyOrderHistory = asyncHandler(async (req, res) => (
  sendSuccess(res, { data: await ordersService.history(req.waiterEstablishmentId) })
));

export const listMyOrdersByTable = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    data: await ordersService.listByTable(req.waiterEstablishmentId, req.params.tableId),
  })
));

export const getMyOrder = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    data: await ordersService.get(req.waiterEstablishmentId, req.params.orderId),
  })
));

export const acceptMyOrder = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    message: 'Order accepted',
    data: await ordersService.accept(req.waiterEstablishmentId, req.params.orderId, req.user),
  })
));

export const rejectMyOrder = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    message: 'Order rejected',
    data: await ordersService.reject(req.waiterEstablishmentId, req.params.orderId),
  })
));

export const updateMyOrderStatus = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    message: 'Order status updated',
    data: await ordersService.updateStatus(
      req.waiterEstablishmentId,
      req.params.orderId,
      req.body.status,
    ),
  })
));