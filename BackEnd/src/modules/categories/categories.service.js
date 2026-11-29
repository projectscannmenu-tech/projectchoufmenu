import { AppError } from '../../shared/errors/app-error.js';
import { categoriesRepository } from './categories.repository.js';

function notFound() {
  return new AppError('Category not found', { statusCode: 404, code: 'CATEGORY_NOT_FOUND' });
}

export const categoriesService = {
  list(establishmentId) {
    return categoriesRepository.findForEstablishment(establishmentId);
  },

  create(establishmentId, input) {
    return categoriesRepository.create(establishmentId, input);
  },

  async update(establishmentId, categoryId, changes) {
    const updated = await categoriesRepository.update(categoryId, establishmentId, changes);
    if (!updated) throw notFound();
    return updated;
  },

  async delete(establishmentId, categoryId) {
    const category = await categoriesRepository.findByIdForEstablishment(categoryId, establishmentId);
    if (!category) throw notFound();
    if (await categoriesRepository.hasProducts(categoryId, establishmentId)) {
      throw new AppError('Move or remove this category’s products before deleting it', {
        statusCode: 409,
        code: 'CATEGORY_HAS_PRODUCTS',
      });
    }
    await categoriesRepository.delete(categoryId, establishmentId);
    return { id: categoryId };
  },
};
