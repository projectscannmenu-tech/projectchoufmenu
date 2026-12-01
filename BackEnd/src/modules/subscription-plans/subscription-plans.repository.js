import { SubscriptionPlan } from './subscription-plan.model.js';
import { SubscriptionPlanStatus } from '../../shared/constants/statuses.js';

export const subscriptionPlansRepository = {
  findById(planId) {
    return SubscriptionPlan.findById(planId);
  },

  findActive() {
    return SubscriptionPlan.find({ status: SubscriptionPlanStatus.ACTIVE })
      .sort({ createdAt: -1 });
  },

  findAll() {
    return SubscriptionPlan.find({}).sort({ createdAt: -1 });
  },

  create(data) {
    return SubscriptionPlan.create(data);
  },

  updateById(planId, changes) {
    return SubscriptionPlan.findByIdAndUpdate(planId, changes, {
      new: true,
      runValidators: true,
    });
  },

  archiveById(planId) {
    return SubscriptionPlan.findByIdAndUpdate(
      planId,
      { $set: { status: SubscriptionPlanStatus.INACTIVE } },
      { new: true, runValidators: true },
    );
  },
  // subscription-plans.repository.js
findAvailablePublic() {
  return SubscriptionPlan
    .find({ status: SubscriptionPlanStatus.ACTIVE })
    .select('name description price durationInMonths features')
    .sort({ price: 1 })
    .lean();
},
};
