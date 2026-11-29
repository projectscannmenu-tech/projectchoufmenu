import { jest } from '@jest/globals';

const establishmentsRepository = {
  findForAdmin: jest.fn(),
};

jest.unstable_mockModule('../../src/modules/establishments/establishments.repository.js', () => ({
  establishmentsRepository,
}));

const { establishmentsService } = await import('../../src/modules/establishments/establishments.service.js');

describe('admin establishments service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('returns filtered establishments from the repository', async () => {
    const filters = { search: 'cafe', type: 'Restaurant', managerId: 'manager-id' };
    const establishments = [{ _id: 'establishment-id', name: 'Cafe' }];
    establishmentsRepository.findForAdmin.mockResolvedValue(establishments);

    await expect(establishmentsService.listForAdmin(filters)).resolves.toBe(establishments);
    expect(establishmentsRepository.findForAdmin).toHaveBeenCalledWith(filters);
  });
});
