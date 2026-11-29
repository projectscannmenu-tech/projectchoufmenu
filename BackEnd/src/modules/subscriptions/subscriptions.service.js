import { AppError } from '../../shared/errors/app-error.js';
import { CURRENCY_TND } from '../../shared/constants/currency.js';
import { SubscriptionPlanStatus, SubscriptionStatus } from '../../shared/constants/statuses.js';
import { paymentsRepository } from '../payments/payments.repository.js';
import { establishmentsRepository } from '../establishments/establishments.repository.js';
import { subscriptionPlansRepository } from '../subscription-plans/subscription-plans.repository.js';
import { subscriptionsRepository } from './subscriptions.repository.js';
import { usersRepository } from '../users/users.repository.js';

function subscriptionNotFound() {
  return new AppError('Subscription not found', {
    statusCode: 404,
    code: 'SUBSCRIPTION_NOT_FOUND',
  });
}

function stateConflict(message) {
  return new AppError(message, {
    statusCode: 409,
    code: 'SUBSCRIPTION_STATE_CONFLICT',
  });
}

function toPlainObject(subscription) {
  return typeof subscription.toObject === 'function'
    ? subscription.toObject()
    : subscription;
}

function hasExpired(subscription, asOf) {
  return subscription.status === SubscriptionStatus.EXPIRED
    || (subscription.status === SubscriptionStatus.ACTIVE
      && new Date(subscription.endDate).getTime() <= asOf.getTime());
}

function withEffectiveStatus(subscription, asOf) {
  const data = toPlainObject(subscription);
  if (data.status === SubscriptionStatus.ACTIVE
    && new Date(data.endDate).getTime() <= asOf.getTime()) {
    return { ...data, status: SubscriptionStatus.EXPIRED };
  }
  return data;
}

function addMonths(date, months) {
  const result = new Date(date);
  const dayOfMonth = result.getUTCDate();
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() + months);
  const lastDayOfMonth = new Date(Date.UTC(
    result.getUTCFullYear(),
    result.getUTCMonth() + 1,
    0,
  )).getUTCDate();
  result.setUTCDate(Math.min(dayOfMonth, lastDayOfMonth));
  return result;
}

function offerSnapshot(plan) {
  return {
    name: plan.name,
    description: plan.description,
    priceTnd: plan.price,
    currency: CURRENCY_TND,
    durationInMonths: plan.durationInMonths,
    features: plan.features ?? [],
  };
}

function idOf(value) {
  return value?._id ?? value?.id ?? value;
}

function ensureManagerOwnership(establishment, managerId) {
  if (!establishment) {
    throw new AppError('Establishment not found', {
      statusCode: 404,
      code: 'ESTABLISHMENT_NOT_FOUND',
    });
  }
  if (String(idOf(establishment.managerId)) !== String(managerId)) {
    throw new AppError('You are not allowed to manage this establishment subscription', {
      statusCode: 403,
      code: 'FORBIDDEN',
    });
  }
}

async function getActivePlan(planId) {
  const plan = await subscriptionPlansRepository.findById(planId);
  if (!plan) {
    throw new AppError('Subscription plan not found', {
      statusCode: 404,
      code: 'PLAN_NOT_FOUND',
    });
  }
  if (plan.status !== SubscriptionPlanStatus.ACTIVE) {
    throw stateConflict('Inactive offers cannot be used for new subscriptions');
  }
  return plan;
}

export const subscriptionsService = {
  async listForAdmin({ status, search } = {}) {
    let establishmentIds;
    if (search) {
      const [establishments, managers] = await Promise.all([
        establishmentsRepository.findForAdmin({ search }),
        usersRepository.findManagers({ search }),
      ]);
      const matchingManagerIds = managers.map((manager) => idOf(manager));
      const managerEstablishments = matchingManagerIds.length
        ? await establishmentsRepository.findForAdmin({ managerIds: matchingManagerIds })
        : [];
      establishmentIds = [...new Set(
        [...establishments, ...managerEstablishments].map((establishment) => String(idOf(establishment))),
      )];
    }

    const asOf = new Date();
    const subscriptions = await subscriptionsRepository.findAll({
      status,
      establishmentIds,
      asOf,
    });
    return subscriptions.map((subscription) => withEffectiveStatus(subscription, asOf));
  },

  async getForAdmin(subscriptionId) {
    const subscription = await subscriptionsRepository.findById(subscriptionId);
    if (!subscription) throw subscriptionNotFound();
    return withEffectiveStatus(subscription, new Date());
  },

  async listForManager(managerId) {
    const establishments = await establishmentsRepository.findByManager(managerId);
    const establishmentIds = establishments.map((establishment) => idOf(establishment));
    if (establishmentIds.length === 0) return [];
    const asOf = new Date();
    const subscriptions = await subscriptionsRepository.findForEstablishments(establishmentIds);
    return subscriptions.map((subscription) => withEffectiveStatus(subscription, asOf));
  },

  async createForManager(managerId, { establishmentId, planId }) {
    const establishment = await establishmentsRepository.findById(establishmentId);
    ensureManagerOwnership(establishment, managerId);
    const plan = await getActivePlan(planId);
    const now = new Date();

    if (await subscriptionsRepository.findCurrentForEstablishment(establishmentId, now)) {
      throw stateConflict('An active subscription already exists; request a renewal instead');
    }
    if (await subscriptionsRepository.findPendingForEstablishment(establishmentId)) {
      throw stateConflict('A subscription request is already pending for this establishment');
    }

    const startDate = now;
    return subscriptionsRepository.create({
      establishmentId,
      planId,
      planSnapshot: offerSnapshot(plan),
      startDate,
      endDate: addMonths(startDate, plan.durationInMonths),
      status: SubscriptionStatus.PENDING,
    });
  },

  async requestRenewal(managerId, subscriptionId, planId) {
    const previous = await subscriptionsRepository.findById(subscriptionId);
    if (!previous) throw subscriptionNotFound();

    const establishmentId = idOf(previous.establishmentId);
    const establishment = await establishmentsRepository.findById(establishmentId);
    ensureManagerOwnership(establishment, managerId);
    const now = new Date();
    if (![SubscriptionStatus.ACTIVE, SubscriptionStatus.EXPIRED].includes(previous.status)
      && !hasExpired(previous, now)) {
      throw stateConflict('Only active or expired subscriptions can be renewed');
    }
    if (previous.status === SubscriptionStatus.CANCELLED
      || previous.status === SubscriptionStatus.SUSPENDED) {
      throw stateConflict('Cancelled or suspended subscriptions cannot be renewed');
    }
    if (await subscriptionsRepository.findPendingRenewal(subscriptionId)) {
      throw stateConflict('A renewal request is already pending for this subscription');
    }

    const plan = await getActivePlan(planId);
    const previousEndDate = new Date(previous.endDate);
    const startDate = previousEndDate > now ? previousEndDate : now;
    return subscriptionsRepository.create({
      establishmentId,
      planId,
      planSnapshot: offerSnapshot(plan),
      renewalOf: subscriptionId,
      startDate,
      endDate: addMonths(startDate, plan.durationInMonths),
      status: SubscriptionStatus.PENDING,
    });
  },

  async updateStatus(subscriptionId, status) {
    const subscription = await subscriptionsRepository.findById(subscriptionId);
    if (!subscription) throw subscriptionNotFound();

    const now = new Date();
    if (hasExpired(subscription, now)
      || (subscription.status === SubscriptionStatus.SUSPENDED
        && new Date(subscription.endDate).getTime() <= now.getTime())) {
      throw stateConflict('Expired subscriptions cannot be activated or suspended');
    }

    if (subscription.status === status) {
      return withEffectiveStatus(subscription, now);
    }

    if (status === SubscriptionStatus.ACTIVE) {
      if (subscription.status === SubscriptionStatus.PENDING) {
        throw stateConflict('Pending subscriptions can only be activated by confirming a payment');
      }
      if (subscription.status !== SubscriptionStatus.SUSPENDED) {
        throw stateConflict('Only suspended subscriptions can be reactivated');
      }
    } else if (status === SubscriptionStatus.SUSPENDED
      && subscription.status !== SubscriptionStatus.ACTIVE) {
      throw stateConflict('Only active subscriptions can be suspended');
    } else if (status === SubscriptionStatus.CANCELLED
      && ![
        SubscriptionStatus.PENDING,
        SubscriptionStatus.ACTIVE,
        SubscriptionStatus.SUSPENDED,
      ].includes(subscription.status)) {
      throw stateConflict('This subscription cannot be cancelled');
    } else if (![SubscriptionStatus.SUSPENDED, SubscriptionStatus.CANCELLED].includes(status)) {
      throw stateConflict('Unsupported subscription status transition');
    }

    const updated = await subscriptionsRepository.updateStatus(subscriptionId, status);
    if (!updated) throw subscriptionNotFound();
    return withEffectiveStatus(updated, now);
  },

  async changePlan(subscriptionId, planId) {
    const subscription = await subscriptionsRepository.findById(subscriptionId);
    if (!subscription) throw subscriptionNotFound();

    const now = new Date();
    const startDate = new Date(subscription.startDate);
    if (subscription.status !== SubscriptionStatus.PENDING || startDate <= now) {
      throw stateConflict('The offer can only be changed on a pending subscription before it starts');
    }

    const currentPlanId = subscription.planId?._id ?? subscription.planId;
    if (String(currentPlanId) === String(planId)) {
      return withEffectiveStatus(subscription, now);
    }

    const plan = await subscriptionPlansRepository.findById(planId);
    if (!plan) {
      throw new AppError('Subscription plan not found', {
        statusCode: 404,
        code: 'PLAN_NOT_FOUND',
      });
    }
    if (plan.status !== SubscriptionPlanStatus.ACTIVE) {
      throw stateConflict('An inactive offer cannot be assigned to a subscription');
    }
    if (await paymentsRepository.findPendingBySubscriptionId(subscriptionId)) {
      throw stateConflict('The offer cannot change while a payment request is pending');
    }

    const endDate = addMonths(startDate, plan.durationInMonths);
    const updated = await subscriptionsRepository.updatePlan(
      subscriptionId,
      planId,
      endDate,
      offerSnapshot(plan),
    );
    if (!updated) throw subscriptionNotFound();
    return withEffectiveStatus(updated, now);
  },
};
