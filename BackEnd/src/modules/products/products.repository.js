import { Product } from './products.model.js';

export const productsRepository = {
  findForEstablishment(establishmentId, filters = {}) {
    const query = { establishmentId };
    if (filters.categoryId) query.categoryId = filters.categoryId;
    if (filters.isAvailable !== undefined) query.isAvailable = filters.isAvailable;
    return Product.find(query)
      .populate({ path: 'categoryId', select: 'name displayOrder' })
      .sort({ createdAt: -1 });
  },

  findByIdForEstablishment(productId, establishmentId) {
    return Product.findOne({ _id: productId, establishmentId });
  },

  findAvailableByIds(productIds, establishmentId) {
    return Product.find({
      _id: { $in: productIds },
      establishmentId,
      isAvailable: true,
    });
  },

  findAvailableById(productId, establishmentId) {
    return Product.findOne({ _id: productId, establishmentId, isAvailable: true });
  },

  create(establishmentId, data) {
    return Product.create({
      ...data,
      price: data.price,
      establishmentId,
    });
  },

  update(productId, establishmentId, changes) {
    return Product.findOneAndUpdate(
      { _id: productId, establishmentId },
      { $set: changes },
      { new: true, runValidators: true },
    );
  },

  setAvailability(productId, establishmentId, isAvailable) {
    return Product.findOneAndUpdate(
      { _id: productId, establishmentId },
      { $set: { isAvailable } },
      { new: true, runValidators: true },
    );
  },

  delete(productId, establishmentId) {
    return Product.findOneAndDelete({ _id: productId, establishmentId });
  },
};
