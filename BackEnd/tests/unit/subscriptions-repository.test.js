import { jest } from '@jest/globals';

const query = {
  populate: jest.fn(),
  sort: jest.fn(),
};
query.populate.mockReturnValue(query);
query.sort.mockReturnValue(query);

const Subscription = {
  find: jest.fn(),
  findOne: jest.fn(),
  findById: jest.fn(),
  findByIdAndUpdate: jest.fn(),
};

jest.unstable_mockModule('../../src/modules/subscriptions/subscription.model.js', () => ({
  Subscription,
}));

const { subscriptionsRepository } = await import('../../src/modules/subscriptions/subscriptions.repository.js');

describe('subscriptions repository', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    query.populate.mockReturnValue(query);
    query.sort.mockReturnValue(query);
  });

  test('filters Active subscriptions by a future end date and populates relationships', () => {
    Subscription.find.mockReturnValue(query);
    const asOf = new Date('2030-01-01T00:00:00.000Z');
    const establishmentIds = ['establishment-id'];

    subscriptionsRepository.findAll({ status: 'Active', establishmentIds, asOf });

    expect(Subscription.find).toHaveBeenCalledWith({
      status: 'Active',
      endDate: { $gt: asOf },
      establishmentId: { $in: establishmentIds },
    });
    expect(query.populate).toHaveBeenNthCalledWith(1, {
      path: 'establishmentId',
      select: 'name type description address phone email location logoUrl photoUrl slug managerId',
      populate: { path: 'managerId', select: 'fullName email phone status' },
    });
    expect(query.populate).toHaveBeenNthCalledWith(2, {
      path: 'planId',
      select: 'name description price durationInMonths features status',
    });
    expect(query.sort).toHaveBeenCalledWith({ createdAt: -1 });
  });

  test('treats overdue Active subscriptions as Expired and maps Inactive to Cancelled', () => {
    Subscription.find.mockReturnValue(query);
    const asOf = new Date('2030-01-01T00:00:00.000Z');

    subscriptionsRepository.findAll({ status: 'Expired', asOf });
    expect(Subscription.find).toHaveBeenLastCalledWith({
      $or: [
        { status: 'Expired' },
        { status: 'Active', endDate: { $lte: asOf } },
      ],
    });

    subscriptionsRepository.findAll({ status: 'Inactive', asOf });
    expect(Subscription.find).toHaveBeenLastCalledWith({ status: 'Cancelled' });
  });

  test('loads a single subscription with its establishment, manager and plan', () => {
    Subscription.findById.mockReturnValue(query);

    expect(subscriptionsRepository.findById('subscription-id')).toBe(query);
    expect(Subscription.findById).toHaveBeenCalledWith('subscription-id');
    expect(query.populate).toHaveBeenCalledTimes(2);
  });

  test('only returns a subscription active at the current instant', () => {
    Subscription.findOne.mockReturnValue(query);
    const asOf = new Date('2030-01-01T00:00:00.000Z');

    expect(subscriptionsRepository.findCurrentForEstablishment('establishment-id', asOf))
      .toBe(query);
    expect(Subscription.findOne).toHaveBeenCalledWith({
      establishmentId: 'establishment-id',
      status: 'Active',
      startDate: { $lte: asOf },
      endDate: { $gt: asOf },
    });
    expect(query.sort).toHaveBeenCalledWith({ endDate: -1 });
  });

  test('updates status and offer with validators enabled', () => {
    Subscription.findByIdAndUpdate.mockReturnValue(query);

    expect(subscriptionsRepository.updateStatus('subscription-id', 'Suspended')).toBe(query);
    expect(Subscription.findByIdAndUpdate).toHaveBeenLastCalledWith(
      'subscription-id',
      { $set: { status: 'Suspended' } },
      { new: true, runValidators: true },
    );

    expect(subscriptionsRepository.updatePlan(
      'subscription-id',
      'plan-id',
      new Date('2030-02-01T00:00:00.000Z'),
    )).toBe(query);
    expect(Subscription.findByIdAndUpdate).toHaveBeenLastCalledWith(
      'subscription-id',
      { $set: { planId: 'plan-id', endDate: new Date('2030-02-01T00:00:00.000Z') } },
      { new: true, runValidators: true },
    );
  });
});
