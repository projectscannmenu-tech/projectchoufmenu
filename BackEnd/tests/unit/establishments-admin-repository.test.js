import { jest } from '@jest/globals';

const query = {
  select: jest.fn(),
  populate: jest.fn(),
  sort: jest.fn(),
};
query.select.mockReturnValue(query);
query.populate.mockReturnValue(query);
query.sort.mockReturnValue(query);

const Establishment = {
  find: jest.fn(),
};

jest.unstable_mockModule('../../src/modules/establishments/establishments.model.js', () => ({
  Establishment,
}));

const { establishmentsRepository } = await import('../../src/modules/establishments/establishments.repository.js');

describe('admin establishments repository', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    query.select.mockReturnValue(query);
    query.populate.mockReturnValue(query);
    query.sort.mockReturnValue(query);
  });

  test('searches, filters and populates the owning manager', () => {
    Establishment.find.mockReturnValue(query);

    establishmentsRepository.findForAdmin({
      search: 'Cafe',
      type: 'Restaurant',
      managerId: '64b000000000000000000001',
    });

    expect(Establishment.find).toHaveBeenCalledWith({
      type: { $regex: '^Restaurant$', $options: 'i' },
      managerId: '64b000000000000000000001',
      $or: ['name', 'type', 'description', 'address', 'phone', 'email', 'slug']
        .map((field) => ({ [field]: { $regex: 'Cafe', $options: 'i' } })),
    });
    expect(query.populate).toHaveBeenCalledWith({
      path: 'managerId',
      select: 'fullName email phone status',
    });
    expect(query.sort).toHaveBeenCalledWith({ createdAt: -1 });
  });

  test('escapes regex input and supports an unfiltered listing', () => {
    Establishment.find.mockReturnValue(query);

    establishmentsRepository.findForAdmin({ search: '[' });
    expect(Establishment.find).toHaveBeenLastCalledWith({
      $or: ['name', 'type', 'description', 'address', 'phone', 'email', 'slug']
        .map((field) => ({ [field]: { $regex: '\\[', $options: 'i' } })),
    });

    establishmentsRepository.findForAdmin();
    expect(Establishment.find).toHaveBeenLastCalledWith({});
  });
});
