import { AppError } from '../../shared/errors/app-error.js';
import { subscriptionPlansRepository } from './subscription-plans.repository.js';

function planNotFound() {
  return new AppError('Subscription plan not found', {
    statusCode: 404,
    code: 'PLAN_NOT_FOUND',
  });
}

export const subscriptionPlansService = {
  async listPlans() {
    return subscriptionPlansRepository.findAll();
  },

  async listAvailablePlans() {
    return subscriptionPlansRepository.findActive();
  },

  async createPlan(input) {
    return subscriptionPlansRepository.create(input);
  },

  async updatePlan(planId, changes) {
    const plan = await subscriptionPlansRepository.updateById(planId, changes);
    if (!plan) throw planNotFound();
    return plan;
  },

  async archivePlan(planId) {
    const plan = await subscriptionPlansRepository.archiveById(planId);
    if (!plan) throw planNotFound();
    return plan;
  },
  listPublic() {
  return subscriptionPlansRepository.findAvailablePublic();
},
};
