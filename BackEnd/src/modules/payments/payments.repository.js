import { Payment } from './payment.model.js';
import { PaymentStatus } from '../../shared/constants/statuses.js';

function populatePayment(query) {
  return query
    .populate({ path: 'managerId', select: 'fullName email phone status' })
    .populate({
      path: 'establishmentId',
      select: 'name type address managerId',
      populate: { path: 'managerId', select: 'fullName email phone status' },
    })
    .populate({
      path: 'subscriptionId',
      select: 'status startDate endDate planId planSnapshot renewalOf',
      populate: { path: 'planId', select: 'name price durationInMonths status' },
    })
    .populate({ path: 'paymentMethodId', select: 'name type status' });
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const paymentsRepository = {
  create(data, options = {}) {
    return new Payment(data).save(options);
  },

  findById(paymentId, { session } = {}) {
    const query = populatePayment(Payment.findById(paymentId));
    return session ? query.session(session) : query;
  },

  findByManagerId(managerId) {
    return populatePayment(Payment.find({ managerId })).sort({ submittedAt: -1 });
  },

  findPendingBySubscriptionId(subscriptionId) {
    return Payment.findOne({ subscriptionId, status: PaymentStatus.PENDING });
  },

  findConfirmedBySubscriptionId(subscriptionId) {
    return Payment.exists({ subscriptionId, status: PaymentStatus.CONFIRMED });
  },

  findAll({ status, search, establishmentIds, managerIds } = {}) {
    const filter = {};
    if (status) filter.status = status;
    if (search) {
      const expression = new RegExp(escapeRegex(search), 'i');
      filter.$or = [
        { transactionReference: expression },
        { establishmentId: { $in: establishmentIds ?? [] } },
        { managerId: { $in: managerIds ?? [] } },
      ];
    }
    return populatePayment(Payment.find(filter)).sort({ submittedAt: -1 });
  },

  reviewPending(paymentId, changes, session) {
    return populatePayment(Payment.findOneAndUpdate(
      { _id: paymentId, status: PaymentStatus.PENDING },
      { $set: changes },
      { new: true, runValidators: true, session },
    ));
  },
};
