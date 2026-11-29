import { asyncHandler } from '../../shared/utils/async-handler.js';
import { sendSuccess } from '../../shared/utils/api-response.js';
import { paymentMethodsService } from './payment-methods.service.js';

export const listPaymentMethods = asyncHandler(async (_req, res) => (
  sendSuccess(res, { data: await paymentMethodsService.listForAdmin() })
));

export const listActivePaymentMethods = asyncHandler(async (_req, res) => (
  sendSuccess(res, { data: await paymentMethodsService.listActive() })
));

export const createPaymentMethod = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    statusCode: 201,
    message: 'Payment method created',
    data: await paymentMethodsService.create(req.body),
  })
));

export const updatePaymentMethod = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    message: 'Payment method updated',
    data: await paymentMethodsService.update(req.params.methodId, req.body),
  })
));

export const updatePaymentMethodStatus = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    message: 'Payment method status updated',
    data: await paymentMethodsService.setStatus(req.params.methodId, req.body.status),
  })
));

export const deactivatePaymentMethod = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    message: 'Payment method deactivated',
    data: await paymentMethodsService.deactivate(req.params.methodId),
  })
));
