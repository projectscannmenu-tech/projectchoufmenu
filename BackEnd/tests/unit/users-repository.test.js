import { jest } from '@jest/globals';

const userQuery = {
  select: jest.fn(),
  lean: jest.fn(),
};
userQuery.select.mockReturnValue(userQuery);

const establishmentQuery = {
  select: jest.fn(),
  sort: jest.fn(),
  lean: jest.fn(),
};
establishmentQuery.select.mockReturnValue(establishmentQuery);
establishmentQuery.sort.mockReturnValue(establishmentQuery);

const User = {
  findOne: jest.fn(),
  findOneAndUpdate: jest.fn(),
};
const Establishment = {
  find: jest.fn(),
};

jest.unstable_mockModule('../../src/modules/users/users.model.js', () => ({ User }));
jest.unstable_mockModule('../../src/modules/establishments/establishments.model.js', () => ({
  Establishment,
}));

const { usersRepository } = await import('../../src/modules/users/users.repository.js');

describe('users repository admin manager operations', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    userQuery.select.mockReturnValue(userQuery);
    establishmentQuery.select.mockReturnValue(establishmentQuery);
    establishmentQuery.sort.mockReturnValue(establishmentQuery);
  });

  test('loads only manager accounts for details', async () => {
    const manager = { _id: 'manager-id' };
    userQuery.lean.mockResolvedValue(manager);
    User.findOne.mockReturnValue(userQuery);

    await expect(usersRepository.findManagerById('manager-id')).resolves.toBe(manager);
    expect(User.findOne).toHaveBeenCalledWith({ _id: 'manager-id', role: 'Manager' });
    expect(userQuery.select).toHaveBeenCalledWith('fullName email phone status createdAt');
  });

  test('loads establishments by their owner reference', async () => {
    const establishments = [{ _id: 'establishment-id', name: 'Cafe' }];
    establishmentQuery.lean.mockResolvedValue(establishments);
    Establishment.find.mockReturnValue(establishmentQuery);

    await expect(usersRepository.findEstablishmentsByManagerId('manager-id'))
      .resolves.toBe(establishments);
    expect(Establishment.find).toHaveBeenCalledWith({ managerId: 'manager-id' });
    expect(establishmentQuery.sort).toHaveBeenCalledWith({ createdAt: -1 });
  });

  test('soft-deletes managers by setting Disabled rather than removing documents', async () => {
    const manager = { _id: 'manager-id', status: 'Disabled' };
    userQuery.lean.mockResolvedValue(manager);
    User.findOneAndUpdate.mockReturnValue(userQuery);

    await expect(usersRepository.disableManager('manager-id')).resolves.toBe(manager);
    expect(User.findOneAndUpdate).toHaveBeenCalledWith(
      { _id: 'manager-id', role: 'Manager' },
      { $set: { status: 'Disabled' } },
      { new: true, runValidators: true },
    );
    expect(User).not.toHaveProperty('findByIdAndDelete');
    expect(User).not.toHaveProperty('deleteOne');
  });
});
