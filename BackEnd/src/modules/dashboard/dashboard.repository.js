import { Establishment } from '../establishments/establishments.model.js';
import { Payment } from '../payments/payment.model.js';
import { SubscriptionPlan } from '../subscription-plans/subscription-plan.model.js';
import { Subscription } from '../subscriptions/subscription.model.js';
import { User } from '../users/users.model.js';
import {
  PaymentStatus,
  SubscriptionStatus,
} from '../../shared/constants/statuses.js';
import { UserRole } from '../../shared/constants/roles.js';

function subscriptionPopulation(query) {
  return query
    .populate({ path: 'establishmentId', select: 'name managerId' })
    .populate({ path: 'planId', select: 'name price durationInMonths' });
}

function getPeriodStart(period, now) {
  if (period === 'year') {
    return new Date(Date.UTC(now.getUTCFullYear() - 4, 0, 1));
  }
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11, 1));
}

export const dashboardRepository = {
  async getOverview(asOf = new Date()) {
    const activeSubscriptions = {
      status: SubscriptionStatus.ACTIVE,
      endDate: { $gt: asOf },
    };
    const expiredSubscriptions = {
      $or: [
        { status: SubscriptionStatus.EXPIRED },
        { status: SubscriptionStatus.ACTIVE, endDate: { $lte: asOf } },
      ],
    };

    const [
      managers,
      establishments,
      active,
      pending,
      suspended,
      expired,
      pendingPayments,
      confirmedPayments,
      rejectedPayments,
      recentManagers,
      recentSubscriptions,
      establishmentsByType,
    ] = await Promise.all([
      User.countDocuments({ role: UserRole.MANAGER }),
      Establishment.countDocuments(),
      Subscription.countDocuments(activeSubscriptions),
      Subscription.countDocuments({ status: SubscriptionStatus.PENDING }),
      Subscription.countDocuments({ status: SubscriptionStatus.SUSPENDED }),
      Subscription.countDocuments(expiredSubscriptions),
      Payment.countDocuments({ status: PaymentStatus.PENDING }),
      Payment.countDocuments({ status: PaymentStatus.CONFIRMED }),
      Payment.countDocuments({ status: PaymentStatus.REJECTED }),
      User.find({ role: UserRole.MANAGER })
        .select('fullName email status createdAt')
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
      subscriptionPopulation(Subscription.find({}))
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
      Establishment.aggregate([
        { $group: { _id: '$type', count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } },
      ]),
    ]);

    return {
      counts: {
        managers,
        establishments,
        activeSubscriptions: active,
        pendingSubscriptions: pending,
        suspendedSubscriptions: suspended,
        expiredSubscriptions: expired,
        pendingPayments,
        confirmedPayments,
        rejectedPayments,
      },
      recentManagers,
      recentSubscriptions,
      establishmentsByType,
    };
  },

  async getStatistics({ period, asOf = new Date() }) {
    const start = getPeriodStart(period, asOf);
    const dateFormat = period === 'year' ? '%Y' : '%Y-%m';
    const groupByDate = [
      { $match: { createdAt: { $gte: start } } },
      {
        $group: {
          _id: { $dateToString: { format: dateFormat, date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ];

    const [
      managerRegistrations,
      establishmentRegistrations,
      subscriptionRequests,
      renewalRequests,
      subscriptionsByPlan,
      subscriptionStatusCounts,
      establishmentsByType,
      paymentStatusCounts,
    ] = await Promise.all([
      User.aggregate([
        { $match: { role: UserRole.MANAGER, createdAt: { $gte: start } } },
        ...groupByDate.slice(1),
      ]),
      Establishment.aggregate(groupByDate),
      Subscription.aggregate([
        { $match: { createdAt: { $gte: start } } },
        ...groupByDate.slice(1),
      ]),
      Subscription.aggregate([
        {
          $match: {
            createdAt: { $gte: start },
            renewalOf: { $exists: true, $ne: null },
          },
        },
        ...groupByDate.slice(1),
      ]),
      Subscription.aggregate([
        {
          $lookup: {
            from: SubscriptionPlan.collection.name,
            localField: 'planId',
            foreignField: '_id',
            as: 'plan',
          },
        },
        {
          $group: {
            _id: { $ifNull: ['$planSnapshot.name', { $arrayElemAt: ['$plan.name', 0] }] },
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1, _id: 1 } },
      ]),
      Subscription.aggregate([
        {
          $project: {
            status: {
              $cond: [
                {
                  $and: [
                    { $eq: ['$status', SubscriptionStatus.ACTIVE] },
                    { $lte: ['$endDate', asOf] },
                  ],
                },
                SubscriptionStatus.EXPIRED,
                '$status',
              ],
            },
          },
        },
        { $group: { _id: '$status', count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      Establishment.aggregate([
        { $group: { _id: '$type', count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } },
      ]),
      Payment.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
    ]);

    return {
      period,
      from: start,
      to: asOf,
      managerRegistrations,
      establishmentRegistrations,
      subscriptionRequests,
      renewalRequests,
      subscriptionsByPlan,
      subscriptionStatusCounts,
      establishmentsByType,
      paymentStatusCounts,
    };
  },
};
