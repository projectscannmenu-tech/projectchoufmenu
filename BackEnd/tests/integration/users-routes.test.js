import { jest } from '@jest/globals';
import request from 'supertest';
import { signAccessToken } from '../../src/shared/utils/tokens.js';

const accounts = new Map();
const usersRepository = {
  findById: jest.fn(),
  findManagers: jest.fn(),
  findManagerById: jest.fn(),
  findEstablishmentsByManagerId: jest.fn(),
  updateManagerStatus: jest.fn(),
  disableManager: jest.fn(),
};

jest.unstable_mockModule('../../src/modules/users/users.repository.js', () => ({
  usersRepository,
}));

const { app } = await import('../../src/app.js');

const adminId = '64b000000000000000000001';
const managerId = '64b000000000000000000002';
const targetManagerId = '64b000000000000000000003';

function tokenFor(id) {
  return signAccessToken({ id });
}

describe('Admin manager routes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    accounts.clear();
    usersRepository.findById.mockImplementation(async (id) => accounts.get(id) ?? null);
  });

  test.each([
    ['manager details', 'get', `/api/v1/users/managers/${targetManagerId}`],
    ['manager status update', 'patch', `/api/v1/users/${targetManagerId}/status`],
    ['manager deletion', 'delete', `/api/v1/users/${targetManagerId}`],
  ])('requires authentication for %s', async (_label, method, path) => {
    const response = await request(app)[method](path);

    expect(response.status).toBe(401);
    expect(usersRepository.findById).not.toHaveBeenCalled();
  });

  test.each([
    ['manager details', 'get', `/api/v1/users/managers/${targetManagerId}`],
    ['manager status update', 'patch', `/api/v1/users/${targetManagerId}/status`],
    ['manager deletion', 'delete', `/api/v1/users/${targetManagerId}`],
  ])('denies non-admin access to %s', async (_label, method, path) => {
    accounts.set(managerId, { id: managerId, role: 'Manager', status: 'Active' });
    const response = await request(app)[method](path)
      .set('Authorization', `Bearer ${tokenFor(managerId)}`);

    expect(response.status).toBe(403);
    expect(usersRepository.findManagerById).not.toHaveBeenCalled();
    expect(usersRepository.disableManager).not.toHaveBeenCalled();
  });

  test.each(['Pending', 'Active', 'Suspended', 'Disabled'])(
    'allows an Admin to set the manager status to %s',
    async (status) => {
      accounts.set(adminId, { id: adminId, role: 'Admin', status: 'Active' });
      const manager = { _id: targetManagerId, fullName: 'Manager', status };
      usersRepository.updateManagerStatus.mockResolvedValue(manager);

      const response = await request(app)
        .patch(`/api/v1/users/${targetManagerId}/status`)
        .set('Authorization', `Bearer ${tokenFor(adminId)}`)
        .send({ status });

      expect(response.status).toBe(200);
      expect(response.body).toMatchObject({ success: true, data: manager });
      expect(usersRepository.updateManagerStatus).toHaveBeenCalledWith(targetManagerId, status);
    },
  );

  test('returns manager details and associated establishments to an admin', async () => {
    accounts.set(adminId, { id: adminId, role: 'Admin', status: 'Active' });
    const manager = { _id: targetManagerId, fullName: 'Manager', status: 'Active' };
    const establishments = [{ _id: '64b000000000000000000004', name: 'Cafe' }];
    usersRepository.findManagerById.mockResolvedValue(manager);
    usersRepository.findEstablishmentsByManagerId.mockResolvedValue(establishments);

    const response = await request(app)
      .get(`/api/v1/users/managers/${targetManagerId}`)
      .set('Authorization', `Bearer ${tokenFor(adminId)}`);

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      success: true,
      data: { ...manager, establishments },
    });
  });

  test('soft-deletes a manager account for an admin', async () => {
    accounts.set(adminId, { id: adminId, role: 'Admin', status: 'Active' });
    const disabledManager = { _id: targetManagerId, fullName: 'Manager', status: 'Disabled' };
    usersRepository.disableManager.mockResolvedValue(disabledManager);

    const response = await request(app)
      .delete(`/api/v1/users/${targetManagerId}`)
      .set('Authorization', `Bearer ${tokenFor(adminId)}`);

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      success: true,
      message: 'Manager account disabled',
      data: disabledManager,
    });
    expect(usersRepository.disableManager).toHaveBeenCalledWith(targetManagerId);
  });
});
