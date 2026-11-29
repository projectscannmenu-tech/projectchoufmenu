import { jest } from '@jest/globals';

const paymentMethodsRepository = {
  findById: jest.fn(),
};
const subscriptionPlansRepository = {};
const establishmentsRepository = {
  findForAdmin: jest.fn(),
  findById: jest.fn(),
};
const subscriptionsRepository = {
  findById: jest.fn(),
  findActiveOverlap: jest.fn(),
  activatePending: jest.fn(),
};
const usersRepository = {
  findManagers: jest.fn(),
};
const paymentsRepository = {
  findPendingBySubscriptionId: jest.fn(),
  create: jest.fn(),
  findById: jest.fn(),
  reviewPending: jest.fn(),
};
const mongoSession = {};

jest.unstable_mockModule('../../src/modules/payment-methods/payment-methods.repository.js', () => ({
  paymentMethodsRepository,
}));
jest.unstable_mockModule('../../src/modules/subscription-plans/subscription-plans.repository.js', () => ({
  subscriptionPlansRepository,
}));
jest.unstable_mockModule('../../src/modules/establishments/establishments.repository.js', () => ({
  establishmentsRepository,
}));
jest.unstable_mockModule('../../src/modules/subscriptions/subscriptions.repository.js', () => ({
  subscriptionsRepository,
}));
jest.unstable_mockModule('../../src/modules/users/users.repository.js', () => ({
  usersRepository,
}));
jest.unstable_mockModule('../../src/modules/payments/payments.repository.js', () => ({
  paymentsRepository,
}));
jest.unstable_mockModule('../../src/shared/utils/with-mongo-transaction.js', () => ({
  withMongoTransaction: (operation) => operation(mongoSession),
}));

const { paymentsService } = await import('../../src/modules/payments/payments.service.js');

describe('payments service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('does not accept an inactive payment method for a manager request', async () => {
    subscriptionsRepository.findById.mockResolvedValue({
      _id: 'subscription-id',
      status: 'Pending',
      establishmentId: 'establishment-id',
      planSnapshot: { name: 'Monthly', priceTnd: '25.00', durationInMonths: 1 },
    });
    establishmentsRepository.findById.mockResolvedValue({
      _id: 'establishment-id',
      managerId: 'manager-id',
    });
    paymentMethodsRepository.findById.mockResolvedValue({
      status: 'Inactive',
    });

    await expect(paymentsService.submitForManager('manager-id', 'subscription-id', {
      paymentMethodId: 'method-id',
      transactionReference: 'TX-123',
    })).rejects.toMatchObject({ statusCode: 409, code: 'PAYMENT_STATE_CONFLICT' });
    expect(paymentsRepository.create).not.toHaveBeenCalled();
  });

  test('rejects a request when the manager does not own its establishment', async () => {
    subscriptionsRepository.findById.mockResolvedValue({
      _id: 'subscription-id',
      status: 'Pending',
      establishmentId: 'establishment-id',
      planSnapshot: { name: 'Monthly', priceTnd: '25.00', durationInMonths: 1 },
    });
    establishmentsRepository.findById.mockResolvedValue({
      _id: 'establishment-id',
      managerId: 'another-manager-id',
    });

    await expect(paymentsService.submitForManager('manager-id', 'subscription-id', {
      paymentMethodId: 'method-id',
      transactionReference: 'TX-123',
    })).rejects.toMatchObject({ statusCode: 403, code: 'FORBIDDEN' });
    expect(paymentMethodsRepository.findById).not.toHaveBeenCalled();
    expect(paymentsRepository.create).not.toHaveBeenCalled();
  });

  test('rejects a payment without activating its subscription', async () => {
    paymentsRepository.findById.mockResolvedValue({
      _id: 'payment-id',
      status: 'Pending',
      subscriptionId: 'subscription-id',
    });
    paymentsRepository.reviewPending.mockResolvedValue({
      _id: 'payment-id',
      status: 'Rejected',
    });

    await expect(paymentsService.review('payment-id', 'admin-id', {
      status: 'Rejected',
      rejectionReason: 'Reference not found',
    })).resolves.toMatchObject({ status: 'Rejected' });

    expect(paymentsRepository.findById).toHaveBeenCalledWith('payment-id', { session: mongoSession });
    expect(paymentsRepository.reviewPending).toHaveBeenCalledWith(
      'payment-id',
      expect.objectContaining({
        status: 'Rejected',
        reviewedBy: 'admin-id',
        reviewedAt: expect.any(Date),
        rejectionReason: 'Reference not found',
      }),
      mongoSession,
    );
    expect(subscriptionsRepository.activatePending).not.toHaveBeenCalled();
  });

  test('activates a pending subscription only after confirming its payment', async () => {
    const subscription = {
      _id: 'subscription-id',
      status: 'Pending',
      establishmentId: 'establishment-id',
      startDate: new Date('2030-01-31T12:00:00.000Z'),
      planSnapshot: { durationInMonths: 1 },
    };
    const payment = {
      _id: 'payment-id',
      status: 'Pending',
      subscriptionId: 'subscription-id',
    };
    const activated = { ...subscription, status: 'Active' };
    const confirmed = { ...payment, status: 'Confirmed' };

    paymentsRepository.findById.mockResolvedValue(payment);
    subscriptionsRepository.findById.mockResolvedValue(subscription);
    subscriptionsRepository.findActiveOverlap.mockResolvedValue(null);
    subscriptionsRepository.activatePending.mockResolvedValue(activated);
    paymentsRepository.reviewPending.mockResolvedValue(confirmed);

    await expect(paymentsService.review('payment-id', 'admin-id', {
      status: 'Confirmed',
    })).resolves.toMatchObject({
      status: 'Confirmed',
      activatedSubscription: activated,
    });

    expect(subscriptionsRepository.activatePending).toHaveBeenCalledWith(
      'subscription-id',
      {
        startDate: expect.any(Date),
        endDate: expect.any(Date),
      },
      mongoSession,
    );
    expect(paymentsRepository.reviewPending).toHaveBeenCalledWith(
      'payment-id',
      expect.objectContaining({
        status: 'Confirmed',
        reviewedBy: 'admin-id',
        reviewedAt: expect.any(Date),
      }),
      mongoSession,
    );
  });
});
