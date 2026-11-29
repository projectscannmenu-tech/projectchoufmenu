import { AppError } from '../../shared/errors/app-error.js';
import { subscriptionsRepository } from '../subscriptions/subscriptions.repository.js';
import { publicMenuRepository } from './public-menu.repository.js';

function unavailable() {
  return new AppError('This menu is not available', {
    statusCode: 404,
    code: 'MENU_NOT_AVAILABLE',
  });
}

async function getActiveEstablishment(slug) {
  const establishment = await publicMenuRepository.findEstablishmentBySlug(slug);
  if (!establishment) throw unavailable();
  const subscription = await subscriptionsRepository.findCurrentForEstablishment(establishment._id);
  if (!subscription) throw unavailable();
  return establishment;
}

export const publicMenuService = {
  async getTableMenu(slug, tableId) {
    const establishment = await getActiveEstablishment(slug);
    const table = await publicMenuRepository.findTable(tableId, establishment._id);
    if (!table) throw unavailable();
    const [categories, products] = await Promise.all([
      publicMenuRepository.findCategories(establishment._id),
      publicMenuRepository.findAvailableProducts(establishment._id),
    ]);
    return { establishment, table, categories, products };
  },

  async getProduct(slug, productId) {
    const establishment = await getActiveEstablishment(slug);
    const product = await publicMenuRepository.findAvailableProduct(productId, establishment._id);
    if (!product) throw unavailable();
    return product;
  },
};
