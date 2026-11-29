import { jest } from '@jest/globals';

const categoriesRepository = {
  findByIdForEstablishment: jest.fn(),
};
const productsRepository = {
  findForEstablishment: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  setAvailability: jest.fn(),
  delete: jest.fn(),
};

jest.unstable_mockModule('../../src/modules/categories/categories.repository.js', () => ({
  categoriesRepository,
}));
jest.unstable_mockModule('../../src/modules/products/products.repository.js', () => ({
  productsRepository,
}));

const { productsService } = await import('../../src/modules/products/products.service.js');

describe('products service', () => {
  beforeEach(() => jest.clearAllMocks());

  test('does not attach a product to a category owned by another establishment', async () => {
    categoriesRepository.findByIdForEstablishment.mockResolvedValue(null);

    await expect(productsService.create('establishment-id', {
      categoryId: 'foreign-category-id',
      name: 'Tea',
      price: '4.500',
    })).rejects.toMatchObject({ statusCode: 400, code: 'INVALID_CATEGORY' });

    expect(productsRepository.create).not.toHaveBeenCalled();
  });

  test('preserves the validated decimal price when creating a product', async () => {
    const category = { _id: 'category-id' };
    const input = { categoryId: 'category-id', name: 'Tea', price: '4.500' };
    categoriesRepository.findByIdForEstablishment.mockResolvedValue(category);
    productsRepository.create.mockResolvedValue({ ...input, establishmentId: 'establishment-id' });

    await expect(productsService.create('establishment-id', input))
      .resolves.toMatchObject({ price: '4.500' });
    expect(productsRepository.create).toHaveBeenCalledWith('establishment-id', input);
  });
});
