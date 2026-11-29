import { Category } from '../categories/categories.model.js';
import { Product } from '../products/products.model.js';

const LIMIT = 5;

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// "cafe" trouve aussi "café" (et inversement), important en français
const accentMap = {
  a: 'aàâä', e: 'eéèêë', i: 'iîï', o: 'oôö', u: 'uùûü', c: 'cç',
};

function buildPattern(query) {
  const normalized = query.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const body = [...normalized].map((char) => (
    accentMap[char] ? `[${accentMap[char]}]` : escapeRegex(char)
  )).join('');
  // début de mot : "caf" trouve "Café Medin" et "Thé café"
  return new RegExp(`(^|\\s)${body}`, 'i');
}

export const searchService = {
  async search(establishmentId, query) {
    const pattern = buildPattern(query);

    const [categories, products] = await Promise.all([
      Category.find({ establishmentId, name: pattern })
        .select('name')
        .sort({ displayOrder: 1 })
        .limit(LIMIT)
        .lean(),
      Product.find({
        establishmentId,
        $or: [{ name: pattern }, { description: pattern }],
      })
        .select('name price imageUrl isAvailable categoryId')
        .populate('categoryId', 'name')
        .sort({ name: 1 })
        .limit(LIMIT)
        .lean(),
    ]);

    return {
      categories: categories.map((item) => ({ id: item._id, name: item.name })),
      products: products.map((item) => ({
        id: item._id,
        name: item.name,
        price: Number(item.price?.toString() ?? 0), // Decimal128 → nombre
        imageUrl: item.imageUrl?.[0] ?? null,
        isAvailable: item.isAvailable,
        categoryName: item.categoryId?.name ?? '',
      })),
    };
  },
};