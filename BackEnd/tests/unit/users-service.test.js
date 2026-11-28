import { jest } from '@jest/globals';

const usersRepository = {
  findManagers: jest.fn(),
  updateManagerStatus: jest.fn(),
};

jest.unstable_mockModule('../../src/modules/users/users.repository.js', () => ({
  usersRepository,
}));

const { usersService } = await import('../../src/modules/users/users.service.js');

describe('users service manager approval', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('lists manager accounts from the repository', async () => {
    const managers = [{ id: 'manager-id', status: 'Pending' }];
    usersRepository.findManagers.mockResolvedValue(managers);

    await expect(usersService.listManagers()).resolves.toBe(managers);
  });

  test('updates manager status and reports a missing manager', async () => {
    const manager = { id: 'manager-id', status: 'Active' };
    usersRepository.updateManagerStatus.mockResolvedValue(manager);

    await expect(usersService.updateManagerStatus('manager-id', 'Active')).resolves.toBe(manager);
    expect(usersRepository.updateManagerStatus).toHaveBeenCalledWith('manager-id', 'Active');

    usersRepository.updateManagerStatus.mockResolvedValue(null);
    await expect(usersService.updateManagerStatus('missing-id', 'Active'))
      .rejects.toMatchObject({ statusCode: 404, code: 'MANAGER_NOT_FOUND' });
  });
});
