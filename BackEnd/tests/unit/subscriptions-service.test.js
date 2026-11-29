import { jest } from '@jest/globals';

const establishmentsRepository = {
  findForAdmin: jest.fn(),
};
const subscriptionPlansRepository = {
  findById: jest.fn(),
};
const paymentsRepository = {
  findPendingBySubscriptionId: jest.fn(),
};
const usersRepository = {
  findManagers: jest.fn(),
};
const subscriptionsRepository = {
  findAll: jest.fn(),
  findForEstablishments: jest.fn(),
  findById: jest.fn(),
  findCurrentForEstablishment: jest.fn(),
  findPendingForEstablishment: jest.fn(),
  findPendingRenewal: jest.fn(),
  create: jest.fn(),
  updateStatus: jest.fn(),
  updatePlan: jest.fn(),
};

jest.unstable_mockModule('../../src/modules/establishments/establishments.repository.js', () => ({
  establishmentsRepository,
}));
jest.unstable_mockModule('../../src/modules/subscription-plans/subscription-plans.repository.js', () => ({
  subscriptionPlansRepository,
}));
jest.unstable_mockModule('../../src/modules/payments/payments.repository.js', () => ({
  paymentsRepository,
}));
jest.unstable_mockModule('../../src/modules/users/users.repository.js', () => ({
  usersRepository,
}));
jest.unstable_mockModule('../../src/modules/subscriptions/subscriptions.repository.js', () => ({
  subscriptionsRepository,
}));

const { subscriptionsService } = await import('../../src/modules/subscriptions/subscriptions.service.js');

describe('subscriptions service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    usersRepository.findManagers.mockResolvedValue([]);
    paymentsRepository.findPendingBySubscriptionId.mockResolvedValue(null);
  });

  test('searches establishments and returns associated subscriptions with effective expiry status', async () => {
    const establishment = { _id: 'establishment-id' };
    const subscriptions = [
      { _id: 'expired-id', status: 'Active', endDate: new Date('2020-01-01T00:00:00.000Z') },
      { _id: 'active-id', status: 'Active', endDate: new Date('2099-01-01T00:00:00.000Z') },
    ];
    establishmentsRepository.findForAdmin.mockResolvedValue([establishment]);
    subscriptionsRepository.findAll.mockResolvedValue(subscriptions);

    const result = await subscriptionsService.listForAdmin({ status: 'Expired', search: 'Cafe' });

    expect(establishmentsRepository.findForAdmin).toHaveBeenCalledWith({ search: 'Cafe' });
    expect(subscriptionsRepository.findAll).toHaveBeenCalledWith(expect.objectContaining({
      status: 'Expired',
      establishmentIds: ['establishment-id'],
      asOf: expect.any(Date),
    }));
    expect(result.map((subscription) => subscription.status)).toEqual(['Expired', 'Active']);
  });

  test('returns an empty result when the establishment search has no matches', async () => {
    establishmentsRepository.findForAdmin.mockResolvedValue([]);
    subscriptionsRepository.findAll.mockResolvedValue([]);

    await expect(subscriptionsService.listForAdmin({ search: 'Missing' })).resolves.toEqual([]);
    expect(subscriptionsRepository.findAll).toHaveBeenCalledWith(expect.objectContaining({
      establishmentIds: [],
    }));
  });

  test('returns subscription details and reports a missing subscription', async () => {
    const subscription = {
      _id: 'subscription-id',
      status: 'Pending',
      planId: { name: 'Standard' },
      establishmentId: { name: 'Cafe' },
    };
    subscriptionsRepository.findById.mockResolvedValue(subscription);

    await expect(subscriptionsService.getForAdmin('subscription-id')).resolves.toEqual(subscription);

    subscriptionsRepository.findById.mockResolvedValue(null);
    await expect(subscriptionsService.getForAdmin('missing-id'))
      .rejects.toMatchObject({ statusCode: 404, code: 'SUBSCRIPTION_NOT_FOUND' });
  });

  test('requires payment confirmation for pending activation and supports suspension recovery', async () => {
    const pending = {
      _id: 'subscription-id',
      status: 'Pending',
      endDate: new Date('2099-01-01T00:00:00.000Z'),
    };
    const active = { ...pending, status: 'Active' };
    const suspended = { ...active, status: 'Suspended' };
    subscriptionsRepository.findById
      .mockResolvedValueOnce(pending)
      .mockResolvedValueOnce(active)
      .mockResolvedValueOnce(suspended);
    subscriptionsRepository.updateStatus
      .mockResolvedValueOnce(suspended)
      .mockResolvedValueOnce(active);

    await expect(subscriptionsService.updateStatus('subscription-id', 'Active'))
      .rejects.toMatchObject({ statusCode: 409, code: 'SUBSCRIPTION_STATE_CONFLICT' });
    await expect(subscriptionsService.updateStatus('subscription-id', 'Suspended'))
      .resolves.toMatchObject({ status: 'Suspended' });
    await expect(subscriptionsService.updateStatus('subscription-id', 'Active'))
      .resolves.toMatchObject({ status: 'Active' });
    expect(subscriptionsRepository.updateStatus).toHaveBeenNthCalledWith(
      1,
      'subscription-id',
      'Suspended',
    );
    expect(subscriptionsRepository.updateStatus).toHaveBeenNthCalledWith(
      2,
      'subscription-id',
      'Active',
    );
  });

  test('rejects invalid status transitions and expired subscriptions', async () => {
    subscriptionsRepository.findById.mockResolvedValueOnce({
      status: 'Pending',
      endDate: new Date('2099-01-01T00:00:00.000Z'),
    });
    await expect(subscriptionsService.updateStatus('subscription-id', 'Suspended'))
      .rejects.toMatchObject({ statusCode: 409, code: 'SUBSCRIPTION_STATE_CONFLICT' });

    subscriptionsRepository.findById.mockResolvedValueOnce({
      status: 'Active',
      endDate: new Date('2020-01-01T00:00:00.000Z'),
    });
    await expect(subscriptionsService.updateStatus('subscription-id', 'Suspended'))
      .rejects.toMatchObject({ statusCode: 409, code: 'SUBSCRIPTION_STATE_CONFLICT' });
    expect(subscriptionsRepository.updateStatus).not.toHaveBeenCalled();
  });

  test('changes the offer only before a pending subscription starts and recalculates its end date', async () => {
    const startDate = new Date('2030-01-31T12:30:00.000Z');
    const subscription = {
      status: 'Pending',
      startDate,
      planId: 'old-plan-id',
      endDate: new Date('2030-02-28T12:30:00.000Z'),
    };
    const newPlan = {
      _id: 'new-plan-id',
      name: 'New plan',
      price: '15.00',
      features: ['Online menu'],
      status: 'Active',
      durationInMonths: 1,
    };
    const updated = { ...subscription, planId: newPlan, endDate: new Date('2030-02-28T12:30:00.000Z') };
    subscriptionsRepository.findById.mockResolvedValue(subscription);
    subscriptionPlansRepository.findById.mockResolvedValue(newPlan);
    subscriptionsRepository.updatePlan.mockResolvedValue(updated);

    await expect(subscriptionsService.changePlan('subscription-id', 'new-plan-id')).resolves.toEqual(updated);
    expect(subscriptionsRepository.updatePlan).toHaveBeenCalledWith(
      'subscription-id',
      'new-plan-id',
      new Date('2030-02-28T12:30:00.000Z'),
      expect.objectContaining({
        name: 'New plan',
        priceTnd: '15.00',
        currency: 'TND',
      }),
    );
  });

  test('does not change offers on started subscriptions or assign inactive offers', async () => {
    subscriptionsRepository.findById.mockResolvedValueOnce({
      status: 'Active',
      startDate: new Date('2030-01-01T00:00:00.000Z'),
      planId: 'old-plan-id',
    });
    await expect(subscriptionsService.changePlan('subscription-id', 'new-plan-id'))
      .rejects.toMatchObject({ statusCode: 409, code: 'SUBSCRIPTION_STATE_CONFLICT' });

    subscriptionsRepository.findById.mockResolvedValueOnce({
      status: 'Pending',
      startDate: new Date('2099-01-01T00:00:00.000Z'),
      planId: 'old-plan-id',
    });
    subscriptionPlansRepository.findById.mockResolvedValue({
      _id: 'new-plan-id',
      status: 'Inactive',
      durationInMonths: 1,
    });
    await expect(subscriptionsService.changePlan('subscription-id', 'new-plan-id'))
      .rejects.toMatchObject({ statusCode: 409, code: 'SUBSCRIPTION_STATE_CONFLICT' });
    expect(subscriptionsRepository.updatePlan).not.toHaveBeenCalled();
  });
});
