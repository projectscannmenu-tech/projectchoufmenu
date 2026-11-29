import { asyncHandler } from '../../shared/utils/async-handler.js';
import { sendSuccess } from '../../shared/utils/api-response.js';
import { subscriptionsService } from './subscriptions.service.js';

export const listSubscriptions = asyncHandler(async (req, res) => {
  const data = await subscriptionsService.listForAdmin(req.validated.query);
  return sendSuccess(res, { data });
});

export const listMySubscriptions = asyncHandler(async (req, res) => (
  sendSuccess(res, { data: await subscriptionsService.listForManager(req.user.id) })
));

export const createManagerSubscription = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    statusCode: 201,
    message: 'Subscription request created',
    data: await subscriptionsService.createForManager(req.user.id, req.body),
  })
));

export const requestSubscriptionRenewal = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    statusCode: 201,
    message: 'Renewal request created',
    data: await subscriptionsService.requestRenewal(
      req.user.id,
      req.params.subscriptionId,
      req.body.planId,
    ),
  })
));

export const getSubscriptionDetails = asyncHandler(async (req, res) => {
  const data = await subscriptionsService.getForAdmin(req.params.subscriptionId);
  return sendSuccess(res, { data });
});

export const updateSubscriptionStatus = asyncHandler(async (req, res) => {
  const data = await subscriptionsService.updateStatus(
    req.params.subscriptionId,
    req.body.status,
  );
  return sendSuccess(res, { message: 'Subscription status updated', data });
});

export const updateSubscriptionPlan = asyncHandler(async (req, res) => {
  const data = await subscriptionsService.changePlan(
    req.params.subscriptionId,
    req.body.planId,
  );
  return sendSuccess(res, { message: 'Subscription plan updated', data });
});
