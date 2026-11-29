import { Subscription } from './subscription.model.js';
import { SubscriptionStatus } from '../../shared/constants/statuses.js';

function populateSubscription(query) {
  return query
    .populate({
      path: 'establishmentId',
      select: 'name type description address phone email location logoUrl photoUrl slug managerId',
      populate: { path: 'managerId', select: 'fullName email phone status' },
    })
    .populate({
      path: 'planId',
      select: 'name description price durationInMonths features status',
    });
}

function withSession(query, session) {
  return session ? query.session(session) : query;
}

function buildFilter({ status, establishmentIds, asOf = new Date() } = {}) {
  const filter = {};
  if (status === SubscriptionStatus.ACTIVE) {
    filter.status = SubscriptionStatus.ACTIVE;
    filter.endDate = { $gt: asOf };
  } else if (status === SubscriptionStatus.EXPIRED) {
    filter.$or = [
      { status: SubscriptionStatus.EXPIRED },
      { status: SubscriptionStatus.ACTIVE, endDate: { $lte: asOf } },
    ];
  } else if (status === 'Inactive') {
    filter.status = SubscriptionStatus.CANCELLED;
  } else if (status) {
    filter.status = status;
  }

  if (establishmentIds !== undefined) {
    filter.establishmentId = { $in: establishmentIds };
  }
  return filter;
}

export const subscriptionsRepository = {
  findAll(filters) {
    return populateSubscription(Subscription.find(buildFilter(filters)))
      .sort({ createdAt: -1 });
  },

  findForEstablishments(establishmentIds) {
    return populateSubscription(Subscription.find({
      establishmentId: { $in: establishmentIds },
    })).sort({ createdAt: -1 });
  },

  findById(subscriptionId, { session } = {}) {
    return withSession(populateSubscription(Subscription.findById(subscriptionId)), session);
  },

  findCurrentForEstablishment(establishmentId, asOf = new Date()) {
    return Subscription.findOne({
      establishmentId,
      status: SubscriptionStatus.ACTIVE,
      startDate: { $lte: asOf },
      endDate: { $gt: asOf },
    }).sort({ endDate: -1 });
  },

  findPendingForEstablishment(establishmentId) {
    return Subscription.findOne({
      establishmentId,
      status: SubscriptionStatus.PENDING,
    });
  },

  findPendingRenewal(renewalOf) {
    return Subscription.findOne({
      renewalOf,
      status: SubscriptionStatus.PENDING,
    });
  },

  findActiveOverlap({ establishmentId, startDate, endDate, excludeId, session }) {
    const filter = {
      establishmentId,
      status: SubscriptionStatus.ACTIVE,
      startDate: { $lt: endDate },
      endDate: { $gt: startDate },
    };
    if (excludeId) filter._id = { $ne: excludeId };
    return withSession(Subscription.findOne(filter), session);
  },

  create(data, { session } = {}) {
    return new Subscription(data).save({ session });
  },

  updateStatus(subscriptionId, status, { session } = {}) {
    return withSession(populateSubscription(Subscription.findByIdAndUpdate(
      subscriptionId,
      { $set: { status } },
      { new: true, runValidators: true, session },
    )), session);
  },

  activatePending(subscriptionId, { startDate, endDate }, session) {
    return withSession(populateSubscription(Subscription.findOneAndUpdate(
      { _id: subscriptionId, status: SubscriptionStatus.PENDING },
      { $set: { status: SubscriptionStatus.ACTIVE, startDate, endDate } },
      { new: true, runValidators: true, session },
    )), session);
  },

  updatePlan(subscriptionId, planId, endDate, planSnapshot) {
    return populateSubscription(Subscription.findByIdAndUpdate(
      subscriptionId,
      { $set: { planId, endDate, planSnapshot } },
      { new: true, runValidators: true },
    ));
  },
};
