import { asyncHandler } from '../../shared/utils/async-handler.js';
import { sendSuccess } from '../../shared/utils/api-response.js';
import { paymentsService } from './payments.service.js';

export const listPayments = asyncHandler(async (req, res) => (
  sendSuccess(res, { data: await paymentsService.listForAdmin(req.validated.query) })
));

export const listMyPayments = asyncHandler(async (req, res) => (
  sendSuccess(res, { data: await paymentsService.listForManager(req.user.id) })
));

export const submitPayment = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    statusCode: 201,
    message: 'Payment request submitted for review',
    data: await paymentsService.submitForManager(
      req.user.id,
      req.params.subscriptionId,
      req.body,
    ),
  })
));

export const reviewPayment = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    message: req.body.status === 'Confirmed' ? 'Payment confirmed' : 'Payment rejected',
    data: await paymentsService.review(req.params.paymentId, req.user.id, req.body),
  })
));
