import { AppError } from '../../shared/errors/app-error.js';
import {
  PaymentMethodStatus,
  PaymentStatus,
  SubscriptionPlanStatus,
  SubscriptionStatus,
} from '../../shared/constants/statuses.js';
import { paymentMethodsRepository } from '../payment-methods/payment-methods.repository.js';
import { subscriptionPlansRepository } from '../subscription-plans/subscription-plans.repository.js';
import { establishmentsRepository } from '../establishments/establishments.repository.js';
import { subscriptionsRepository } from '../subscriptions/subscriptions.repository.js';
import { usersRepository } from '../users/users.repository.js';
import { paymentsRepository } from './payments.repository.js';
import { withMongoTransaction } from '../../shared/utils/with-mongo-transaction.js';

function paymentNotFound() {
  return new AppError('Payment not found', {
    statusCode: 404,
    code: 'PAYMENT_NOT_FOUND',
  });
}

function paymentConflict(message) {
  return new AppError(message, {
    statusCode: 409,
    code: 'PAYMENT_STATE_CONFLICT',
  });
}

function idOf(value) {
  return value?._id ?? value?.id ?? value;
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

export const paymentsService = {
  async listForAdmin({ status, search } = {}) {
    let establishmentIds;
    let managerIds;
    if (search) {
      const [establishments, managers] = await Promise.all([
        establishmentsRepository.findForAdmin({ search }),
        usersRepository.findManagers({ search }),
      ]);
      establishmentIds = establishments.map((item) => idOf(item));
      managerIds = managers.map((item) => idOf(item));
    }
    return paymentsRepository.findAll({ status, search, establishmentIds, managerIds });
  },

  listForManager(managerId) {
    return paymentsRepository.findByManagerId(managerId);
  },

  async submitForManager(managerId, subscriptionId, input) {
    const subscription = await subscriptionsRepository.findById(subscriptionId);
    if (!subscription) {
      throw new AppError('Subscription not found', {
        statusCode: 404,
        code: 'SUBSCRIPTION_NOT_FOUND',
      });
    }

    const establishmentId = idOf(subscription.establishmentId);
    const establishment = await establishmentsRepository.findById(establishmentId);
    if (!establishment) {
      throw new AppError('Establishment not found', {
        statusCode: 404,
        code: 'ESTABLISHMENT_NOT_FOUND',
      });
    }
    if (String(idOf(establishment.managerId)) !== String(managerId)) {
      throw new AppError('You are not allowed to submit payment for this establishment', {
        statusCode: 403,
        code: 'FORBIDDEN',
      });
    }
    if (subscription.status !== SubscriptionStatus.PENDING) {
      throw paymentConflict('Only pending subscriptions can receive payment requests');
    }
    if (!subscription.planSnapshot) {
      throw paymentConflict('The subscription has no offer snapshot and cannot receive a payment request');
    }

    const method = await paymentMethodsRepository.findById(input.paymentMethodId);
    if (!method) {
      throw new AppError('Payment method not found', {
        statusCode: 404,
        code: 'PAYMENT_METHOD_NOT_FOUND',
      });
    }
    if (method.status !== PaymentMethodStatus.ACTIVE) {
      throw paymentConflict('Inactive payment methods cannot be used');
    }
    if (await paymentsRepository.findPendingBySubscriptionId(subscriptionId)) {
      throw paymentConflict('A payment request is already pending for this subscription');
    }

    try {
      return await paymentsRepository.create({
        subscriptionId,
        establishmentId,
        managerId,
        paymentMethodId: input.paymentMethodId,
        paymentMethodSnapshot: {
          name: method.name,
          type: method.type,
          instructions: method.instructions,
        },
        offerSnapshot: subscription.planSnapshot,
        transactionReference: input.transactionReference,
      });
    } catch (error) {
      if (error?.code === 11000) {
        throw paymentConflict('A payment request is already pending for this subscription');
      }
      throw error;
    }
  },

  async review(paymentId, adminId, { status, rejectionReason }) {
    return withMongoTransaction(async (session) => {
      const payment = await paymentsRepository.findById(paymentId, { session });
      if (!payment) throw paymentNotFound();
      if (payment.status !== PaymentStatus.PENDING) {
        throw paymentConflict('This payment request has already been reviewed');
      }

      const review = {
        status,
        reviewedBy: adminId,
        reviewedAt: new Date(),
      };
      if (status === PaymentStatus.REJECTED) {
        review.rejectionReason = rejectionReason;
        const rejected = await paymentsRepository.reviewPending(paymentId, review, session);
        if (!rejected) throw paymentConflict('This payment request has already been reviewed');
        return rejected;
      }

      const subscriptionId = idOf(payment.subscriptionId);
      const subscription = await subscriptionsRepository.findById(subscriptionId, { session });
      if (!subscription || subscription.status !== SubscriptionStatus.PENDING) {
        throw paymentConflict('The linked subscription is no longer pending');
      }
      if (!subscription.planSnapshot) {
        throw paymentConflict('The subscription has no offer snapshot and cannot be activated');
      }

      const now = new Date();
      let startDate = now;
      let renewalOf;
      if (subscription.renewalOf) {
        renewalOf = idOf(subscription.renewalOf);
        const previous = await subscriptionsRepository.findById(renewalOf, { session });
        if (!previous || previous.status === SubscriptionStatus.CANCELLED) {
          throw paymentConflict('The previous subscription cannot be renewed');
        }
        if (new Date(previous.endDate) > now) startDate = new Date(previous.endDate);
      }

      const endDate = addMonths(startDate, subscription.planSnapshot.durationInMonths);
      const establishmentId = idOf(subscription.establishmentId);
      const overlapping = await subscriptionsRepository.findActiveOverlap({
        establishmentId,
        startDate,
        endDate,
        excludeId: renewalOf,
        session,
      });
      if (overlapping) {
        throw paymentConflict('The establishment already has an overlapping active subscription');
      }

      const activated = await subscriptionsRepository.activatePending(
        subscriptionId,
        { startDate, endDate },
        session,
      );
      if (!activated) throw paymentConflict('The linked subscription has already changed');

      const confirmed = await paymentsRepository.reviewPending(paymentId, review, session);
      if (!confirmed) throw paymentConflict('This payment request has already been reviewed');
      return {
        ...(typeof confirmed.toObject === 'function' ? confirmed.toObject() : confirmed),
        activatedSubscription: activated,
      };
    });
  },
};
