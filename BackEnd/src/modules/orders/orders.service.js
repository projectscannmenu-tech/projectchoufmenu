import { AppError } from '../../shared/errors/app-error.js';
import { OrderStatus, SubscriptionStatus } from '../../shared/constants/statuses.js';
import { UserRole } from '../../shared/constants/roles.js';
import { productsRepository } from '../products/products.repository.js';
import { subscriptionsRepository } from '../subscriptions/subscriptions.repository.js';
import { tablesRepository } from '../tables/tables.repository.js';
import { ordersRepository } from './orders.repository.js';

const transitions = Object.freeze({
  [OrderStatus.PENDING]: [OrderStatus.ACCEPTED, OrderStatus.REJECTED, OrderStatus.CANCELLED],
  [OrderStatus.ACCEPTED]: [OrderStatus.PREPARING, OrderStatus.CANCELLED],
  [OrderStatus.PREPARING]: [OrderStatus.READY],
  [OrderStatus.READY]: [OrderStatus.SERVED],
});

function orderNotFound() {
  return new AppError('Order not found', { statusCode: 404, code: 'ORDER_NOT_FOUND' });
}

function orderConflict(message = 'This order can no longer be changed') {
  return new AppError(message, { statusCode: 409, code: 'ORDER_STATE_CONFLICT' });
}

function idOf(value) {
  return value?._id ?? value?.id ?? value;
}

function priceInMillimes(value) {
  const amount = String(value);
  const match = /^(\d+)(?:\.(\d{1,3}))?$/.exec(amount);
  if (!match) {
    throw new AppError('A product has an invalid TND price', {
      statusCode: 409,
      code: 'INVALID_PRODUCT_PRICE',
    });
  }
  return BigInt(match[1]) * 1000n + BigInt((match[2] ?? '').padEnd(3, '0') || '0');
}

function formatMillimes(value) {
  const whole = value / 1000n;
  const fraction = String(value % 1000n).padStart(3, '0');
  return `${whole}.${fraction}`;
}

async function ensureActiveSubscription(establishmentId) {
  const subscription = await subscriptionsRepository.findCurrentForEstablishment(establishmentId);
  if (!subscription || subscription.status !== SubscriptionStatus.ACTIVE) {
    throw new AppError('An active subscription is required for this feature', {
      statusCode: 403,
      code: 'SUBSCRIPTION_REQUIRED',
    });
  }
}

export const ordersService = {
  list(establishmentId, filters) {
    return ordersRepository.findForEstablishment(establishmentId, filters);
  },

  history(establishmentId) {
    return ordersRepository.findHistory(establishmentId);
  },

  async listByTable(establishmentId, tableId) {
    const table = await tablesRepository.findByIdForEstablishment(tableId, establishmentId);
    if (!table) throw new AppError('Table not found', { statusCode: 404, code: 'TABLE_NOT_FOUND' });
    return ordersRepository.findForTable(establishmentId, tableId);
  },

  async get(establishmentId, orderId) {
    const order = await ordersRepository.findByIdForEstablishment(orderId, establishmentId);
    if (!order) throw orderNotFound();
    return order;
  },

  async createPublic({ tableId, items }) {
    const table = await tablesRepository.findById(tableId);
    if (!table) {
      throw new AppError('Table not found', { statusCode: 404, code: 'TABLE_NOT_FOUND' });
    }
    const establishmentId = idOf(table.establishmentId);
    await ensureActiveSubscription(establishmentId);

    const productIds = items.map((item) => item.productId);
    const products = await productsRepository.findAvailableByIds(productIds, establishmentId);
    if (products.length !== productIds.length) {
      throw new AppError('One or more products are unavailable', {
        statusCode: 400,
        code: 'PRODUCT_UNAVAILABLE',
      });
    }

    const byId = new Map(products.map((product) => [String(idOf(product)), product]));
    let total = 0n;
    const orderItems = items.map(({ productId, quantity }) => {
      const product = byId.get(String(productId));
      const unitPrice = priceInMillimes(product.price);
      const subtotal = unitPrice * BigInt(quantity);
      total += subtotal;
      return {
        productId,
        productName: product.name,
        unitPrice: formatMillimes(unitPrice),
        quantity,
        subtotal: formatMillimes(subtotal),
      };
    });

    return ordersRepository.create({
      establishmentId,
      tableId,
      items: orderItems,
      totalAmount: formatMillimes(total),
      status: OrderStatus.PENDING,
    });
  },

  async accept(establishmentId, orderId, user) {
    const order = await this.get(establishmentId, orderId);
    if (order.status !== OrderStatus.PENDING) throw orderConflict();
    const changes = user.role === UserRole.WAITER ? { waiterId: user.id } : {};
    const updated = await ordersRepository.transition(
      orderId,
      establishmentId,
      OrderStatus.PENDING,
      OrderStatus.ACCEPTED,
      changes,
    );
    if (!updated) throw orderConflict();
    return updated;
  },

  async reject(establishmentId, orderId) {
    const order = await this.get(establishmentId, orderId);
    if (order.status !== OrderStatus.PENDING) throw orderConflict();
    const updated = await ordersRepository.transition(
      orderId,
      establishmentId,
      OrderStatus.PENDING,
      OrderStatus.REJECTED,
    );
    if (!updated) throw orderConflict();
    return updated;
  },

  async updateStatus(establishmentId, orderId, status) {
    const order = await this.get(establishmentId, orderId);
    if (!transitions[order.status]?.includes(status)) {
      throw orderConflict(`Cannot change an order from ${order.status} to ${status}`);
    }
    const updated = await ordersRepository.transition(
      orderId,
      establishmentId,
      order.status,
      status,
    );
    if (!updated) throw orderConflict();
    return updated;
  },
};
