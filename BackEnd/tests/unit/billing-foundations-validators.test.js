import {
  createPlanSchema,
  updatePlanSchema,
} from '../../src/modules/subscription-plans/subscription-plans.validator.js';
import {
  createPaymentMethodSchema,
  updatePaymentMethodSchema,
} from '../../src/modules/payment-methods/payment-methods.validator.js';
import {
  reviewPaymentSchema,
  submitPaymentSchema,
} from '../../src/modules/payments/payments.validator.js';

describe('billing foundation validators', () => {
  test.each([1, 12])('accepts offer duration %s and preserves decimal price as a string', (durationInMonths) => {
    const result = createPlanSchema.safeParse({
      body: {
        name: 'Standard',
        price: '10.125',
        durationInMonths,
        features: [],
      },
    });

    expect(result.success).toBe(true);
    expect(result.data.body.price).toBe('10.125');
  });

  test('rejects other durations and prices with unsupported precision', () => {
    const baseOffer = { name: 'Standard', price: '10.125', features: [] };
    const unsupportedDuration = createPlanSchema.safeParse({
      body: { ...baseOffer, durationInMonths: 6 },
    });
    const overPrecision = updatePlanSchema.safeParse({
      params: { planId: '0123456789abcdef01234567' },
      body: { price: '10.1251' },
    });

    expect(unsupportedDuration.success).toBe(false);
    expect(overPrecision.success).toBe(false);
  });

  test('does not accept client-supplied payment amount or status in payment requests', () => {
    const result = submitPaymentSchema.safeParse({
      body: {
        paymentMethodId: '0123456789abcdef01234567',
        transactionReference: 'TX-100',
        amountTnd: '10.000',
      },
    });

    expect(result.success).toBe(false);
  });

  test('requires a rejection reason and allows only final payment decisions', () => {
    const base = { params: { paymentId: '0123456789abcdef01234567' } };
    const missingReason = reviewPaymentSchema.safeParse({
      ...base,
      body: { status: 'Rejected' },
    });
    const pendingDecision = reviewPaymentSchema.safeParse({
      ...base,
      body: { status: 'Pending' },
    });
    const validRejection = reviewPaymentSchema.safeParse({
      ...base,
      body: { status: 'Rejected', rejectionReason: 'Reference could not be verified.' },
    });

    expect(missingReason.success).toBe(false);
    expect(pendingDecision.success).toBe(false);
    expect(validRejection.success).toBe(true);
  });

  test('validates payment method configuration and status updates', () => {
    const validMethod = createPaymentMethodSchema.safeParse({
      body: { name: 'D17', type: 'D17', instructions: 'Use merchant reference.' },
    });
    const invalidMethod = createPaymentMethodSchema.safeParse({
      body: { name: 'Other', type: 'Unknown', instructions: 'Instructions.' },
    });
    const statusUpdate = updatePaymentMethodSchema.safeParse({
      params: { methodId: '0123456789abcdef01234567' },
      body: { status: 'Inactive' },
    });

    expect(validMethod.success).toBe(true);
    expect(invalidMethod.success).toBe(false);
    expect(statusUpdate.success).toBe(true);
  });
});
