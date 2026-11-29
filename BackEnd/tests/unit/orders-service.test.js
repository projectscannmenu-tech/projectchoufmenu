import { jest } from '@jest/globals';

const productsRepository = {
  findAvailableByIds: jest.fn(),
};
const subscriptionsRepository = {
  findCurrentForEstablishment: jest.fn(),
};
const tablesRepository = {
  findById: jest.fn(),
  findByIdForEstablishment: jest.fn(),
};
const ordersRepository = {
  findForEstablishment: jest.fn(),
  findHistory: jest.fn(),
  findForTable: jest.fn(),
  findByIdForEstablishment: jest.fn(),
  create: jest.fn(),
  transition: jest.fn(),
};

jest.unstable_mockModule('../../src/modules/products/products.repository.js', () => ({
  productsRepository,
}));
jest.unstable_mockModule('../../src/modules/subscriptions/subscriptions.repository.js', () => ({
  subscriptionsRepository,
}));
jest.unstable_mockModule('../../src/modules/tables/tables.repository.js', () => ({
  tablesRepository,
}));
jest.unstable_mockModule('../../src/modules/orders/orders.repository.js', () => ({
  ordersRepository,
}));

const { ordersService } = await import('../../src/modules/orders/orders.service.js');

describe('orders service', () => {
  beforeEach(() => jest.clearAllMocks());

  test('calculates total and item snapshots from current database prices', async () => {
    tablesRepository.findById.mockResolvedValue({
      _id: 'table-id',
      establishmentId: 'establishment-id',
    });
    subscriptionsRepository.findCurrentForEstablishment.mockResolvedValue({ status: 'Active' });
    productsRepository.findAvailableByIds.mockResolvedValue([
      { _id: 'product-a', name: 'Tea', price: '4.500' },
      { _id: 'product-b', name: 'Cake', price: '8.250' },
    ]);
    ordersRepository.create.mockImplementation(async (order) => order);

    await expect(ordersService.createPublic({
      tableId: 'table-id',
      items: [
        { productId: 'product-a', quantity: 2 },
        { productId: 'product-b', quantity: 1 },
      ],
    })).resolves.toMatchObject({
      status: 'Pending',
      totalAmount: '17.250',
      items: [
        { productName: 'Tea', unitPrice: '4.500', quantity: 2, subtotal: '9.000' },
        { productName: 'Cake', unitPrice: '8.250', quantity: 1, subtotal: '8.250' },
      ],
    });
  });

  test('rejects orders without an active subscription or available products', async () => {
    tablesRepository.findById.mockResolvedValue({
      _id: 'table-id',
      establishmentId: 'establishment-id',
    });
    subscriptionsRepository.findCurrentForEstablishment.mockResolvedValue(null);

    await expect(ordersService.createPublic({
      tableId: 'table-id',
      items: [{ productId: 'product-id', quantity: 1 }],
    })).rejects.toMatchObject({ statusCode: 403, code: 'SUBSCRIPTION_REQUIRED' });
    expect(productsRepository.findAvailableByIds).not.toHaveBeenCalled();

    subscriptionsRepository.findCurrentForEstablishment.mockResolvedValue({ status: 'Active' });
    productsRepository.findAvailableByIds.mockResolvedValue([]);
    await expect(ordersService.createPublic({
      tableId: 'table-id',
      items: [{ productId: 'product-id', quantity: 1 }],
    })).rejects.toMatchObject({ statusCode: 400, code: 'PRODUCT_UNAVAILABLE' });
    expect(ordersRepository.create).not.toHaveBeenCalled();
  });

  test('does not allow invalid order-state transitions', async () => {
    ordersRepository.findByIdForEstablishment.mockResolvedValue({
      _id: 'order-id',
      status: 'Pending',
    });

    await expect(ordersService.updateStatus('establishment-id', 'order-id', 'Served'))
      .rejects.toMatchObject({ statusCode: 409, code: 'ORDER_STATE_CONFLICT' });
    expect(ordersRepository.transition).not.toHaveBeenCalled();
  });

  test('assigns a waiter when accepting an order and prevents duplicate acceptance', async () => {
    ordersRepository.findByIdForEstablishment.mockResolvedValue({
      _id: 'order-id',
      status: 'Pending',
    });
    ordersRepository.transition.mockResolvedValue({ _id: 'order-id', status: 'Accepted' });

    await expect(ordersService.accept('establishment-id', 'order-id', {
      id: 'waiter-id',
      role: 'Waiter',
    })).resolves.toMatchObject({ status: 'Accepted' });
    expect(ordersRepository.transition).toHaveBeenCalledWith(
      'order-id',
      'establishment-id',
      'Pending',
      'Accepted',
      { waiterId: 'waiter-id' },
    );

    ordersRepository.findByIdForEstablishment.mockResolvedValue({
      _id: 'order-id',
      status: 'Accepted',
    });
    await expect(ordersService.accept('establishment-id', 'order-id', {
      id: 'waiter-id',
      role: 'Waiter',
    })).rejects.toMatchObject({ statusCode: 409, code: 'ORDER_STATE_CONFLICT' });
  });
});
