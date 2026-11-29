import { Establishment } from '../establishments/establishments.model.js';
import { Table } from '../tables/tables.model.js';
import { Category } from '../categories/categories.model.js';
import { Product } from '../products/products.model.js';

export const publicMenuRepository = {
  findEstablishmentBySlug(slug) {
    return Establishment.findOne({ slug })
      .select('name type description logoUrl photoUrl slug');
  },

  findTable(tableId, establishmentId) {
    return Table.findOne({ _id: tableId, establishmentId })
      .select('tableNumber');
  },

  findCategories(establishmentId) {
    return Category.find({ establishmentId }).sort({ displayOrder: 1, createdAt: 1 });
  },

  findAvailableProducts(establishmentId) {
    return Product.find({ establishmentId, isAvailable: true })
      .populate({ path: 'categoryId', select: 'name' })
      .sort({ createdAt: -1 });
  },

  findAvailableProduct(productId, establishmentId) {
    return Product.findOne({ _id: productId, establishmentId, isAvailable: true })
      .populate({ path: 'categoryId', select: 'name' });
  },
};
