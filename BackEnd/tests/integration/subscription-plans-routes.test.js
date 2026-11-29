import { jest } from '@jest/globals';
import request from 'supertest';
import { signAccessToken } from '../../src/shared/utils/tokens.js';

const accounts = new Map();
const usersRepository = {
  findById: jest.fn(),
};
const subscriptionPlansRepository = {
  findAll: jest.fn(),
  create: jest.fn(),
  updateById: jest.fn(),
  archiveById: jest.fn(),
};

jest.unstable_mockModule('../../src/modules/users/users.repository.js', () => ({
  usersRepository,
}));
jest.unstable_mockModule('../../src/modules/subscription-plans/subscription-plans.repository.js', () => ({
  subscriptionPlansRepository,
}));

const { app } = await import('../../src/app.js');

const adminId = '64b000000000000000000001';
const managerId = '64b000000000000000000002';
const planId = '64b000000000000000000003';
const planInput = {
  name: 'Standard',
  description: 'For small establishments',
  price: '12.50',
  durationInMonths: 1,
  features: ['Online menu'],
};
const protectedRoutes = [
  ['list', 'get', '/api/v1/subscription-plans', null],
  ['create', 'post', '/api/v1/subscription-plans', planInput],
  ['update', 'patch', `/api/v1/subscription-plans/${planId}`, { price: '15.00' }],
  ['archive', 'delete', `/api/v1/subscription-plans/${planId}`, null],
];

function tokenFor(id) {
  return signAccessToken({ id });
}

function executeRoute(method, path, body) {
  let routeRequest = request(app)[method](path);
  if (body) routeRequest = routeRequest.send(body);
  return routeRequest;
}

describe('Admin subscription plan routes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    accounts.clear();
    usersRepository.findById.mockImplementation(async (id) => accounts.get(id) ?? null);
  });

  test.each(protectedRoutes)('requires authentication to %s plans', async (_label, method, path, body) => {
    const response = await executeRoute(method, path, body);

    expect(response.status).toBe(401);
  });

  test.each(protectedRoutes)('denies non-admin users permission to %s plans', async (_label, method, path, body) => {
    accounts.set(managerId, { id: managerId, role: 'Manager', status: 'Active' });

    const response = await executeRoute(method, path, body)
      .set('Authorization', `Bearer ${tokenFor(managerId)}`);

    expect(response.status).toBe(403);
  });

  test('lists plans in the response envelope for an admin', async () => {
    accounts.set(adminId, { id: adminId, role: 'Admin', status: 'Active' });
    const plans = [{ _id: planId, ...planInput, status: 'Active' }];
    subscriptionPlansRepository.findAll.mockResolvedValue(plans);

    const response = await executeRoute('get', '/api/v1/subscription-plans')
      .set('Authorization', `Bearer ${tokenFor(adminId)}`);

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ success: true, data: plans });
  });

  test('creates a plan for an admin', async () => {
    accounts.set(adminId, { id: adminId, role: 'Admin', status: 'Active' });
    const plan = { _id: planId, ...planInput, status: 'Active' };
    subscriptionPlansRepository.create.mockResolvedValue(plan);

    const response = await executeRoute('post', '/api/v1/subscription-plans', planInput)
      .set('Authorization', `Bearer ${tokenFor(adminId)}`);

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      success: true,
      message: 'Subscription plan created',
      data: plan,
    });
    expect(subscriptionPlansRepository.create).toHaveBeenCalledWith(planInput);
  });

  test('updates an existing plan for an admin', async () => {
    accounts.set(adminId, { id: adminId, role: 'Admin', status: 'Active' });
    const plan = { _id: planId, ...planInput, price: '15.00', status: 'Active' };
    subscriptionPlansRepository.updateById.mockResolvedValue(plan);

    const response = await executeRoute('patch', `/api/v1/subscription-plans/${planId}`, { price: '15.00' })
      .set('Authorization', `Bearer ${tokenFor(adminId)}`);

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ success: true, data: plan });
  });

  test('archives a plan without deleting historical references', async () => {
    accounts.set(adminId, { id: adminId, role: 'Admin', status: 'Active' });
    const plan = { _id: planId, ...planInput, status: 'Inactive' };
    subscriptionPlansRepository.archiveById.mockResolvedValue(plan);

    const response = await executeRoute('delete', `/api/v1/subscription-plans/${planId}`)
      .set('Authorization', `Bearer ${tokenFor(adminId)}`);

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      success: true,
      message: 'Subscription plan archived',
      data: plan,
    });
    expect(subscriptionPlansRepository.archiveById).toHaveBeenCalledWith(planId);
  });

  test('validates plan input before creating', async () => {
    accounts.set(adminId, { id: adminId, role: 'Admin', status: 'Active' });

    const response = await executeRoute('post', '/api/v1/subscription-plans', { name: 'Invalid' })
      .set('Authorization', `Bearer ${tokenFor(adminId)}`);

    expect(response.status).toBe(400);
    expect(subscriptionPlansRepository.create).not.toHaveBeenCalled();
  });
});
