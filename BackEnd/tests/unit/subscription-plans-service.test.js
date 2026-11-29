import { jest } from '@jest/globals';

const subscriptionPlansRepository = {
  findAll: jest.fn(),
  create: jest.fn(),
  updateById: jest.fn(),
  archiveById: jest.fn(),
};

jest.unstable_mockModule('../../src/modules/subscription-plans/subscription-plans.repository.js', () => ({
  subscriptionPlansRepository,
}));

const { subscriptionPlansService } = await import('../../src/modules/subscription-plans/subscription-plans.service.js');

describe('subscription plans service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('lists plans from the repository', async () => {
    const plans = [{ _id: 'plan-id', name: 'Standard' }];
    subscriptionPlansRepository.findAll.mockResolvedValue(plans);

    await expect(subscriptionPlansService.listPlans()).resolves.toBe(plans);
  });

  test('creates a plan with the validated input', async () => {
    const input = {
      name: 'Standard',
      description: 'For small establishments',
      price: '12.50',
      durationInMonths: 1,
      features: ['Online menu'],
    };
    const plan = { ...input, status: 'Active' };
    subscriptionPlansRepository.create.mockResolvedValue(plan);

    await expect(subscriptionPlansService.createPlan(input)).resolves.toBe(plan);
    expect(subscriptionPlansRepository.create).toHaveBeenCalledWith(input);
  });

  test('updates an existing plan and reports a missing plan', async () => {
    const changes = { price: '15.00' };
    const plan = { _id: 'plan-id', ...changes };
    subscriptionPlansRepository.updateById.mockResolvedValue(plan);

    await expect(subscriptionPlansService.updatePlan('plan-id', changes)).resolves.toBe(plan);
    expect(subscriptionPlansRepository.updateById).toHaveBeenCalledWith('plan-id', changes);

    subscriptionPlansRepository.updateById.mockResolvedValue(null);
    await expect(subscriptionPlansService.updatePlan('missing-id', changes))
      .rejects.toMatchObject({ statusCode: 404, code: 'PLAN_NOT_FOUND' });
  });

  test('archives a plan and reports a missing plan', async () => {
    const plan = { _id: 'plan-id', status: 'Inactive' };
    subscriptionPlansRepository.archiveById.mockResolvedValue(plan);

    await expect(subscriptionPlansService.archivePlan('plan-id')).resolves.toBe(plan);
    expect(subscriptionPlansRepository.archiveById).toHaveBeenCalledWith('plan-id');

    subscriptionPlansRepository.archiveById.mockResolvedValue(null);
    await expect(subscriptionPlansService.archivePlan('missing-id'))
      .rejects.toMatchObject({ statusCode: 404, code: 'PLAN_NOT_FOUND' });
  });
});
