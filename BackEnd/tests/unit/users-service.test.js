import { jest } from '@jest/globals';

const usersRepository = {
  findManagers: jest.fn(),
  findManagerById: jest.fn(),
  findEstablishmentsByManagerId: jest.fn(),
  updateManagerStatus: jest.fn(),
  disableManager: jest.fn(),
  findWaitersByEstablishmentId: jest.fn(),
  findWaiterById: jest.fn(),
  updateWaiter: jest.fn(),
  findByEmail: jest.fn(),
  create: jest.fn(),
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

  test('returns manager details with establishments', async () => {
    const manager = { _id: 'manager-id', fullName: 'Manager' };
    const establishments = [{ _id: 'establishment-id', name: 'Cafe' }];
    usersRepository.findManagerById.mockResolvedValue(manager);
    usersRepository.findEstablishmentsByManagerId.mockResolvedValue(establishments);

    await expect(usersService.getManagerDetails('manager-id')).resolves.toEqual({
      ...manager,
      establishments,
    });
    expect(usersRepository.findEstablishmentsByManagerId).toHaveBeenCalledWith('manager-id');
  });

  test('reports a missing manager without looking up establishments', async () => {
    usersRepository.findManagerById.mockResolvedValue(null);

    await expect(usersService.getManagerDetails('missing-id'))
      .rejects.toMatchObject({ statusCode: 404, code: 'MANAGER_NOT_FOUND' });
    expect(usersRepository.findEstablishmentsByManagerId).not.toHaveBeenCalled();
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

  test('disables a manager without deleting the account and reports a missing manager', async () => {
    const manager = { id: 'manager-id', status: 'Disabled' };
    usersRepository.disableManager.mockResolvedValue(manager);

    await expect(usersService.disableManager('manager-id')).resolves.toBe(manager);
    expect(usersRepository.disableManager).toHaveBeenCalledWith('manager-id');

    usersRepository.disableManager.mockResolvedValue(null);
    await expect(usersService.disableManager('missing-id'))
      .rejects.toMatchObject({ statusCode: 404, code: 'MANAGER_NOT_FOUND' });
  });

  test('disables a waiter logically within its establishment', async () => {
    const waiter = { id: 'waiter-id', status: 'Disabled' };
    usersRepository.updateWaiter.mockResolvedValue(waiter);

    await expect(usersService.disableWaiter('establishment-id', 'waiter-id'))
      .resolves.toBe(waiter);
    expect(usersRepository.updateWaiter).toHaveBeenCalledWith(
      'waiter-id',
      'establishment-id',
      { status: 'Disabled' },
    );
  });

  test('creates an active waiter with contact details and a hashed password', async () => {
    usersRepository.findByEmail.mockResolvedValue(null);
    usersRepository.create.mockImplementation(async (account) => account);

    const waiter = await usersService.createWaiter('establishment-id', {
      fullName: 'Youssef',
      email: 'youssef@example.test',
      phone: '+216 20 000 000',
      password: 'Temporary-Password-2026',
    });

    expect(waiter).toMatchObject({
      fullName: 'Youssef',
      email: 'youssef@example.test',
      phone: '+216 20 000 000',
      role: 'Waiter',
      status: 'Active',
      establishmentId: 'establishment-id',
    });
    expect(waiter.passwordHash).not.toBe('Temporary-Password-2026');
  });
});
