import { jest } from '@jest/globals';
import request from 'supertest';
import { signAccessToken } from '../../src/shared/utils/tokens.js';

const accounts = new Map();
const usersRepository = {
  findById: jest.fn(),
};
const establishmentsRepository = {
  findForAdmin: jest.fn(),
  findByManager: jest.fn(),
};

jest.unstable_mockModule('../../src/modules/users/users.repository.js', () => ({
  usersRepository,
}));
jest.unstable_mockModule('../../src/modules/establishments/establishments.repository.js', () => ({
  establishmentsRepository,
}));

const { app } = await import('../../src/app.js');

const adminId = '64b000000000000000000001';
const managerId = '64b000000000000000000002';

function tokenFor(id) {
  return signAccessToken({ id });
}

describe('Admin establishments route', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    accounts.clear();
    usersRepository.findById.mockImplementation(async (id) => accounts.get(id) ?? null);
  });

  test('requires authentication', async () => {
    const response = await request(app).get('/api/v1/admin/establishments');

    expect(response.status).toBe(401);
    expect(establishmentsRepository.findForAdmin).not.toHaveBeenCalled();
  });

  test('denies access to non-admin users', async () => {
    accounts.set(managerId, { id: managerId, role: 'Manager', status: 'Active' });

    const response = await request(app)
      .get('/api/v1/admin/establishments')
      .set('Authorization', `Bearer ${tokenFor(managerId)}`);

    expect(response.status).toBe(403);
    expect(establishmentsRepository.findForAdmin).not.toHaveBeenCalled();
  });

  test('returns establishments and populated manager data to an admin', async () => {
    accounts.set(adminId, { id: adminId, role: 'Admin', status: 'Active' });
    const establishments = [{
      _id: '64b000000000000000000003',
      name: 'Cafe',
      managerId: { _id: managerId, fullName: 'Manager', email: 'manager@example.com' },
    }];
    establishmentsRepository.findForAdmin.mockResolvedValue(establishments);

    const response = await request(app)
      .get(`/api/v1/admin/establishments?search=cafe&type=Restaurant&managerId=${managerId}`)
      .set('Authorization', `Bearer ${tokenFor(adminId)}`);

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ success: true, data: establishments });
    expect(establishmentsRepository.findForAdmin).toHaveBeenCalledWith({
      search: 'cafe',
      type: 'Restaurant',
      managerId,
    });
  });

  test('rejects invalid filters before querying the repository', async () => {
    accounts.set(adminId, { id: adminId, role: 'Admin', status: 'Active' });

    const response = await request(app)
      .get('/api/v1/admin/establishments?managerId=not-an-object-id')
      .set('Authorization', `Bearer ${tokenFor(adminId)}`);

    expect(response.status).toBe(400);
    expect(establishmentsRepository.findForAdmin).not.toHaveBeenCalled();
  });

  test('preserves the manager-only establishment listing', async () => {
    accounts.set(managerId, { id: managerId, role: 'Manager', status: 'Active' });
    establishmentsRepository.findByManager.mockResolvedValue([]);

    const response = await request(app)
      .get('/api/v1/establishments')
      .set('Authorization', `Bearer ${tokenFor(managerId)}`);

    expect(response.status).toBe(200);
    expect(establishmentsRepository.findByManager).toHaveBeenCalledWith(managerId);
    expect(establishmentsRepository.findForAdmin).not.toHaveBeenCalled();
  });
});
