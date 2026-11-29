import { jest } from '@jest/globals';
import request from 'supertest';
import { signAccessToken } from '../../src/shared/utils/tokens.js';

const accounts = new Map();
const usersRepository = {
  findById: jest.fn(),
  findManagers: jest.fn(),
};
const establishmentsRepository = {
  findForAdmin: jest.fn(),
};
const subscriptionPlansRepository = {
  findById: jest.fn(),
};
const paymentsRepository = {
  findPendingBySubscriptionId: jest.fn(),
};
const subscriptionsRepository = {
  findAll: jest.fn(),
  findById: jest.fn(),
  updateStatus: jest.fn(),
  updatePlan: jest.fn(),
};

jest.unstable_mockModule('../../src/modules/users/users.repository.js', () => ({
  usersRepository,
}));
jest.unstable_mockModule('../../src/modules/establishments/establishments.repository.js', () => ({
  establishmentsRepository,
}));
jest.unstable_mockModule('../../src/modules/subscription-plans/subscription-plans.repository.js', () => ({
  subscriptionPlansRepository,
}));
jest.unstable_mockModule('../../src/modules/payments/payments.repository.js', () => ({
  paymentsRepository,
}));
jest.unstable_mockModule('../../src/modules/subscriptions/subscriptions.repository.js', () => ({
  subscriptionsRepository,
}));

const { app } = await import('../../src/app.js');

const adminId = '64b000000000000000000001';
const managerId = '64b000000000000000000002';
const establishmentId = '64b000000000000000000003';
const planId = '64b000000000000000000004';
const subscriptionId = '64b000000000000000000005';
const futureDate = new Date('2099-01-01T00:00:00.000Z');
const protectedRoutes = [
  ['list', 'get', '/api/v1/subscriptions', null],
  ['details', 'get', `/api/v1/subscriptions/${subscriptionId}`, null],
  ['status change', 'patch', `/api/v1/subscriptions/${subscriptionId}/status`, { status: 'Active' }],
  ['offer change', 'patch', `/api/v1/subscriptions/${subscriptionId}/plan`, { planId }],
];

function tokenFor(id) {
  return signAccessToken({ id });
}

function executeRoute(method, path, body) {
  let routeRequest = request(app)[method](path);
  if (body) routeRequest = routeRequest.send(body);
  return routeRequest;
}

describe('Admin subscription routes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    accounts.clear();
    usersRepository.findById.mockImplementation(async (id) => accounts.get(id) ?? null);
    usersRepository.findManagers.mockResolvedValue([]);
    paymentsRepository.findPendingBySubscriptionId.mockResolvedValue(null);
  });

  test.each(protectedRoutes)('requires authentication for %s', async (_label, method, path, body) => {
    const response = await executeRoute(method, path, body);
    expect(response.status).toBe(401);
  });

  test.each(protectedRoutes)('denies non-admin access to %s', async (_label, method, path, body) => {
    accounts.set(managerId, { id: managerId, role: 'Manager', status: 'Active' });
    const response = await executeRoute(method, path, body)
      .set('Authorization', `Bearer ${tokenFor(managerId)}`);
    expect(response.status).toBe(403);
  });

  test('lists subscriptions with status and establishment filters', async () => {
    accounts.set(adminId, { id: adminId, role: 'Admin', status: 'Active' });
    establishmentsRepository.findForAdmin.mockResolvedValue([{ _id: establishmentId }]);
    subscriptionsRepository.findAll.mockResolvedValue([]);

    const response = await request(app)
      .get(`/api/v1/subscriptions?status=Inactive&search=Cafe`)
      .set('Authorization', `Bearer ${tokenFor(adminId)}`);

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ success: true, data: [] });
    expect(establishmentsRepository.findForAdmin).toHaveBeenCalledWith({ search: 'Cafe' });
    expect(subscriptionsRepository.findAll).toHaveBeenCalledWith(expect.objectContaining({
      status: 'Inactive',
      establishmentIds: [establishmentId],
    }));
  });

  test('returns subscription details including populated related data', async () => {
    accounts.set(adminId, { id: adminId, role: 'Admin', status: 'Active' });
    const subscription = {
      _id: subscriptionId,
      status: 'Pending',
      startDate: futureDate,
      endDate: new Date('2099-02-01T00:00:00.000Z'),
      establishmentId: {
        _id: establishmentId,
        name: 'Cafe',
        managerId: { _id: managerId, fullName: 'Manager' },
      },
      planId: { _id: planId, name: 'Standard', price: '12.50', durationInMonths: 1 },
    };
    subscriptionsRepository.findById.mockResolvedValue(subscription);

    const response = await request(app)
      .get(`/api/v1/subscriptions/${subscriptionId}`)
      .set('Authorization', `Bearer ${tokenFor(adminId)}`);

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      success: true,
      data: {
        ...subscription,
        startDate: futureDate.toISOString(),
        endDate: '2099-02-01T00:00:00.000Z',
      },
    });
  });

  test('allows an admin to activate or suspend according to current state', async () => {
    accounts.set(adminId, { id: adminId, role: 'Admin', status: 'Active' });
    subscriptionsRepository.findById.mockResolvedValue({
      _id: subscriptionId,
      status: 'Active',
      endDate: futureDate,
    });
    subscriptionsRepository.updateStatus.mockResolvedValue({
      _id: subscriptionId,
      status: 'Suspended',
      endDate: futureDate,
    });

    const response = await request(app)
      .patch(`/api/v1/subscriptions/${subscriptionId}/status`)
      .set('Authorization', `Bearer ${tokenFor(adminId)}`)
      .send({ status: 'Suspended' });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      success: true,
      message: 'Subscription status updated',
      data: { status: 'Suspended' },
    });
  });

  test('allows changing the offer on an upcoming pending subscription', async () => {
    accounts.set(adminId, { id: adminId, role: 'Admin', status: 'Active' });
    const startDate = new Date('2099-01-31T12:30:00.000Z');
    subscriptionsRepository.findById.mockResolvedValue({
      _id: subscriptionId,
      status: 'Pending',
      startDate,
      planId: 'old-plan-id',
    });
    subscriptionPlansRepository.findById.mockResolvedValue({
      _id: planId,
      status: 'Active',
      durationInMonths: 1,
    });
    subscriptionsRepository.updatePlan.mockResolvedValue({
      _id: subscriptionId,
      status: 'Pending',
      startDate,
      endDate: new Date('2099-02-28T12:30:00.000Z'),
      planId: { _id: planId, name: 'Standard' },
    });

    const response = await request(app)
      .patch(`/api/v1/subscriptions/${subscriptionId}/plan`)
      .set('Authorization', `Bearer ${tokenFor(adminId)}`)
      .send({ planId });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      success: true,
      message: 'Subscription plan updated',
      data: { planId: { _id: planId, name: 'Standard' } },
    });
  });

  test('rejects invalid filters and unsupported status changes', async () => {
    accounts.set(adminId, { id: adminId, role: 'Admin', status: 'Active' });

    const filterResponse = await request(app)
      .get('/api/v1/subscriptions?status=Unknown')
      .set('Authorization', `Bearer ${tokenFor(adminId)}`);
    const statusResponse = await request(app)
      .patch(`/api/v1/subscriptions/${subscriptionId}/status`)
      .set('Authorization', `Bearer ${tokenFor(adminId)}`)
      .send({ status: 'Unknown' });

    expect(filterResponse.status).toBe(400);
    expect(statusResponse.status).toBe(400);
    expect(subscriptionsRepository.findAll).not.toHaveBeenCalled();
    expect(subscriptionsRepository.updateStatus).not.toHaveBeenCalled();
  });
});
