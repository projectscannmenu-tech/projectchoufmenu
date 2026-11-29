import { jest } from '@jest/globals';

const categoriesRepository = {
  findForEstablishment: jest.fn(),
  findByIdForEstablishment: jest.fn(),
  hasProducts: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
};

jest.unstable_mockModule('../../src/modules/categories/categories.repository.js', () => ({
  categoriesRepository,
}));

const { categoriesService } = await import('../../src/modules/categories/categories.service.js');

describe('categories service', () => {
  beforeEach(() => jest.clearAllMocks());

  test('refuses to delete a category while it contains products', async () => {
    categoriesRepository.findByIdForEstablishment.mockResolvedValue({ _id: 'category-id' });
    categoriesRepository.hasProducts.mockResolvedValue(true);

    await expect(categoriesService.delete('establishment-id', 'category-id'))
      .rejects.toMatchObject({ statusCode: 409, code: 'CATEGORY_HAS_PRODUCTS' });
    expect(categoriesRepository.delete).not.toHaveBeenCalled();
  });

  test('scopes category updates to the requested establishment', async () => {
    categoriesRepository.update.mockResolvedValue(null);

    await expect(categoriesService.update('establishment-id', 'category-id', { name: 'Lunch' }))
      .rejects.toMatchObject({ statusCode: 404, code: 'CATEGORY_NOT_FOUND' });
    expect(categoriesRepository.update).toHaveBeenCalledWith(
      'category-id',
      'establishment-id',
      { name: 'Lunch' },
    );
  });
});
