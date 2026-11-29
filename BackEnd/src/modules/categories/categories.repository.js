import { Category } from './categories.model.js';
import { Product } from '../products/products.model.js';

export const categoriesRepository = {
  findForEstablishment(establishmentId) {
    return Category.find({ establishmentId }).sort({ displayOrder: 1, createdAt: 1 });
  },

  findByIdForEstablishment(categoryId, establishmentId) {
    return Category.findOne({ _id: categoryId, establishmentId });
  },

  hasProducts(categoryId, establishmentId) {
    return Product.exists({ categoryId, establishmentId });
  },

  create(establishmentId, data) {
    return Category.create({ ...data, establishmentId });
  },

  update(categoryId, establishmentId, changes) {
    return Category.findOneAndUpdate(
      { _id: categoryId, establishmentId },
      { $set: changes },
      { new: true, runValidators: true },
    );
  },

  delete(categoryId, establishmentId) {
    return Category.findOneAndDelete({ _id: categoryId, establishmentId });
  },
};
