import { asyncHandler } from '../../shared/utils/async-handler.js';
import { sendSuccess } from '../../shared/utils/api-response.js';
import { subscriptionPlansService } from './subscription-plans.service.js';

export const listPlans = asyncHandler(async (_req, res) => {
  const data = await subscriptionPlansService.listPlans();
  return sendSuccess(res, { data });
});

export const listAvailablePlans = asyncHandler(async (_req, res) => {
  const data = await subscriptionPlansService.listAvailablePlans();
  return sendSuccess(res, { data });
});

export const createPlan = asyncHandler(async (req, res) => {
  const data = await subscriptionPlansService.createPlan(req.body);
  return sendSuccess(res, { message: 'Subscription plan created', data, statusCode: 201 });
});

export const updatePlan = asyncHandler(async (req, res) => {
  const data = await subscriptionPlansService.updatePlan(req.params.planId, req.body);
  return sendSuccess(res, { message: 'Subscription plan updated', data });
});

export const deletePlan = asyncHandler(async (req, res) => {
  const data = await subscriptionPlansService.archivePlan(req.params.planId);
  return sendSuccess(res, { message: 'Subscription plan archived', data });
});

// subscription-plans.controller.js
export const listPublicPlans = asyncHandler(async (_req, res) => (
  sendSuccess(res, { data: await subscriptionPlansService.listPublic() })
));