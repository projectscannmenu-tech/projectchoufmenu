import mongoose from 'mongoose';
import { PaymentMethod } from '../../src/modules/payment-methods/payment-method.model.js';
import { Payment } from '../../src/modules/payments/payment.model.js';
import { SubscriptionPlan } from '../../src/modules/subscription-plans/subscription-plan.model.js';
import { Subscription } from '../../src/modules/subscriptions/subscription.model.js';

const objectId = () => new mongoose.Types.ObjectId();

describe('billing foundation models', () => {
  test.each([1, 12])('accepts a %s-month offer at TND millime precision', async (durationInMonths) => {
    const plan = new SubscriptionPlan({
      name: 'Standard',
      price: '12.345',
      durationInMonths,
      features: [],
    });

    await expect(plan.validate()).resolves.toBeUndefined();
    expect(plan.price.toString()).toBe('12.345');
  });

  test('rejects unsupported offer durations and more than three TND decimal places', async () => {
    const invalidDuration = new SubscriptionPlan({
      name: 'Unsupported',
      price: '10.000',
      durationInMonths: 6,
      features: [],
    });
    const invalidPrice = new SubscriptionPlan({
      name: 'Over-precision',
      price: '10.0001',
      durationInMonths: 1,
      features: [],
    });

    await expect(invalidDuration.validate()).rejects.toMatchObject({
      errors: { durationInMonths: expect.anything() },
    });
    await expect(invalidPrice.validate()).rejects.toMatchObject({
      errors: { price: expect.anything() },
    });
  });

  test('keeps snapshots optional for legacy subscriptions and preserves renewal linkage', async () => {
    const legacy = new Subscription({
      establishmentId: objectId(),
      planId: objectId(),
      startDate: new Date('2025-01-01T00:00:00.000Z'),
      endDate: new Date('2025-02-01T00:00:00.000Z'),
      status: 'Expired',
    });

    await expect(legacy.validate()).resolves.toBeUndefined();
    expect(legacy.planSnapshot).toBeUndefined();
    expect(legacy.renewalOf).toBeUndefined();

    const renewal = new Subscription({
      establishmentId: objectId(),
      planId: objectId(),
      renewalOf: legacy._id,
      startDate: new Date('2025-02-01T00:00:00.000Z'),
      endDate: new Date('2025-03-01T00:00:00.000Z'),
      planSnapshot: {
        name: 'Standard',
        description: 'Monthly access',
        priceTnd: '12.345',
        currency: 'TND',
        durationInMonths: 1,
        features: ['Digital menu'],
      },
    });

    await expect(renewal.validate()).resolves.toBeUndefined();
    expect(renewal.planSnapshot.priceTnd.toString()).toBe('12.345');
    expect(renewal.renewalOf).toEqual(legacy._id);
  });

  test('defaults payment methods to Active and accepts separate inactive status', async () => {
    const activeMethod = new PaymentMethod({
      name: 'D17',
      type: 'D17',
      instructions: 'Use the configured merchant reference.',
    });
    const inactiveMethod = new PaymentMethod({
      name: 'Old bank account',
      type: 'BankTransfer',
      instructions: 'No longer available.',
      status: 'Inactive',
    });

    await expect(activeMethod.validate()).resolves.toBeUndefined();
    await expect(inactiveMethod.validate()).resolves.toBeUndefined();
    expect(activeMethod.status).toBe('Active');
    expect(inactiveMethod.status).toBe('Inactive');
  });

  test('creates pending payments with separate status and immutable price/method snapshots', async () => {
    const payment = new Payment({
      subscriptionId: objectId(),
      establishmentId: objectId(),
      managerId: objectId(),
      paymentMethodId: objectId(),
      paymentMethodSnapshot: {
        name: 'D17',
        type: 'D17',
        instructions: 'Merchant reference 123.',
      },
      offerSnapshot: {
        name: 'Annual',
        description: 'Twelve months',
        priceTnd: '120.125',
        currency: 'TND',
        durationInMonths: 12,
        features: ['Digital menu'],
      },
      transactionReference: 'TX-2026-001',
    });

    await expect(payment.validate()).resolves.toBeUndefined();
    expect(payment.status).toBe('Pending');
    expect(payment.offerSnapshot.priceTnd.toString()).toBe('120.125');
    expect(payment.paymentMethodSnapshot.instructions).toBe('Merchant reference 123.');
  });

  test('requires an administrator decision and a reason for rejected payments', async () => {
    const paymentDetails = {
      subscriptionId: objectId(),
      establishmentId: objectId(),
      managerId: objectId(),
      paymentMethodId: objectId(),
      paymentMethodSnapshot: {
        name: 'D17',
        type: 'D17',
        instructions: 'Payment instructions.',
      },
      offerSnapshot: {
        name: 'Monthly',
        priceTnd: '10.000',
        currency: 'TND',
        durationInMonths: 1,
        features: [],
      },
      transactionReference: 'TX-2026-002',
    };
    const unreviewedConfirmation = new Payment({
      ...paymentDetails,
      status: 'Confirmed',
    });
    const rejectionWithoutReason = new Payment({
      ...paymentDetails,
      status: 'Rejected',
      reviewedBy: objectId(),
      reviewedAt: new Date(),
    });

    await expect(unreviewedConfirmation.validate()).rejects.toMatchObject({
      errors: {
        reviewedBy: expect.anything(),
        reviewedAt: expect.anything(),
      },
    });
    await expect(rejectionWithoutReason.validate()).rejects.toMatchObject({
      errors: { rejectionReason: expect.anything() },
    });
  });
});
