import { jest } from '@jest/globals';

const query = {
  sort: jest.fn(),
};
query.sort.mockReturnValue(query);

const SubscriptionPlan = {
  findById: jest.fn(),
  find: jest.fn(),
  create: jest.fn(),
  findByIdAndUpdate: jest.fn(),
};

jest.unstable_mockModule('../../src/modules/subscription-plans/subscription-plan.model.js', () => ({
  SubscriptionPlan,
}));

const { subscriptionPlansRepository } = await import('../../src/modules/subscription-plans/subscription-plans.repository.js');

describe('subscription plans repository', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    query.sort.mockReturnValue(query);
  });

  test('finds a plan by id for subscription offer validation', () => {
    SubscriptionPlan.findById.mockReturnValue('plan-query');

    expect(subscriptionPlansRepository.findById('plan-id')).toBe('plan-query');
    expect(SubscriptionPlan.findById).toHaveBeenCalledWith('plan-id');
  });

  test('lists all plans newest first, including archived plans', () => {
    SubscriptionPlan.find.mockReturnValue(query);

    subscriptionPlansRepository.findAll();

    expect(SubscriptionPlan.find).toHaveBeenCalledWith({});
    expect(query.sort).toHaveBeenCalledWith({ createdAt: -1 });
  });

  test('lists only active plans for new subscriptions', () => {
    SubscriptionPlan.find.mockReturnValue(query);

    subscriptionPlansRepository.findActive();

    expect(SubscriptionPlan.find).toHaveBeenCalledWith({ status: 'Active' });
    expect(query.sort).toHaveBeenCalledWith({ createdAt: -1 });
  });

  test('creates plans from validated input', async () => {
    const input = { name: 'Standard', price: '10.00', durationInMonths: 1, features: [] };
    const plan = { _id: 'plan-id', ...input };
    SubscriptionPlan.create.mockResolvedValue(plan);

    await expect(subscriptionPlansRepository.create(input)).resolves.toBe(plan);
    expect(SubscriptionPlan.create).toHaveBeenCalledWith(input);
  });

  test('updates plans with Mongoose validation enabled', () => {
    SubscriptionPlan.findByIdAndUpdate.mockReturnValue('update-query');

    expect(subscriptionPlansRepository.updateById('plan-id', { price: '15.00' }))
      .toBe('update-query');
    expect(SubscriptionPlan.findByIdAndUpdate).toHaveBeenCalledWith(
      'plan-id',
      { price: '15.00' },
      { new: true, runValidators: true },
    );
  });

  test('archives without physically deleting plans or their subscription references', () => {
    SubscriptionPlan.findByIdAndUpdate.mockReturnValue('archive-query');

    expect(subscriptionPlansRepository.archiveById('plan-id')).toBe('archive-query');
    expect(SubscriptionPlan.findByIdAndUpdate).toHaveBeenCalledWith(
      'plan-id',
      { $set: { status: 'Inactive' } },
      { new: true, runValidators: true },
    );
    expect(SubscriptionPlan).not.toHaveProperty('findByIdAndDelete');
    expect(SubscriptionPlan).not.toHaveProperty('deleteOne');
  });
});
