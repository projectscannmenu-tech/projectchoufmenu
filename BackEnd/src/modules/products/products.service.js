import { AppError } from '../../shared/errors/app-error.js';
import { categoriesRepository } from '../categories/categories.repository.js';
import { productsRepository } from './products.repository.js';

function productNotFound() {
  return new AppError('Product not found', { statusCode: 404, code: 'PRODUCT_NOT_FOUND' });
}

async function ensureCategory(establishmentId, categoryId) {
  const category = await categoriesRepository.findByIdForEstablishment(categoryId, establishmentId);
  if (!category) {
    throw new AppError('Category not found in this establishment', {
      statusCode: 400,
      code: 'INVALID_CATEGORY',
    });
  }
}

export const productsService = {
  list(establishmentId, filters) {
    return productsRepository.findForEstablishment(establishmentId, filters);
  },

  async create(establishmentId, input) {
    await ensureCategory(establishmentId, input.categoryId);
    return productsRepository.create(establishmentId, input);
  },

  async update(establishmentId, productId, changes) {
    if (changes.categoryId) await ensureCategory(establishmentId, changes.categoryId);
    const updated = await productsRepository.update(productId, establishmentId, changes);
    if (!updated) throw productNotFound();
    return updated;
  },

  async setAvailability(establishmentId, productId, isAvailable) {
    const updated = await productsRepository.setAvailability(productId, establishmentId, isAvailable);
    if (!updated) throw productNotFound();
    return updated;
  },

  async delete(establishmentId, productId) {
    const deleted = await productsRepository.delete(productId, establishmentId);
    if (!deleted) throw productNotFound();
    return { id: productId };
  },
};
