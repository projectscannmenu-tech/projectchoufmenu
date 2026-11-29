import { jest } from '@jest/globals';

const subscriptionsRepository = {
  findCurrentForEstablishment: jest.fn(),
};

jest.unstable_mockModule('../../src/modules/subscriptions/subscriptions.repository.js', () => ({
  subscriptionsRepository,
}));

const { requireActiveSubscription } = await import(
  '../../src/middlewares/require-active-subscription.js'
);

describe('active subscription middleware', () => {
  beforeEach(() => jest.clearAllMocks());

  test('allows administrators without querying a manager subscription', async () => {
    const next = jest.fn();
    await requireActiveSubscription({ user: { role: 'Admin' }, params: {} }, {}, next);

    expect(next).toHaveBeenCalledWith();
    expect(subscriptionsRepository.findCurrentForEstablishment).not.toHaveBeenCalled();
  });

  test('blocks managers without an active subscription', async () => {
    const next = jest.fn();
    subscriptionsRepository.findCurrentForEstablishment.mockResolvedValue(null);

    await requireActiveSubscription({
      user: { role: 'Manager' },
      params: { establishmentId: 'establishment-id' },
    }, {}, next);

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({ statusCode: 403, code: 'SUBSCRIPTION_REQUIRED' }),
    );
  });

  test('exposes an active subscription to downstream handlers', async () => {
    const next = jest.fn();
    const subscription = { id: 'subscription-id', status: 'Active' };
    subscriptionsRepository.findCurrentForEstablishment.mockResolvedValue(subscription);
    const request = {
      user: { role: 'Manager' },
      params: { establishmentId: 'establishment-id' },
    };

    await requireActiveSubscription(request, {}, next);

    expect(request.activeSubscription).toBe(subscription);
    expect(next).toHaveBeenCalledWith();
  });
});
