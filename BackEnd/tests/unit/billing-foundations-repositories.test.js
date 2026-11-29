import { jest } from '@jest/globals';

const methodQuery = { sort: jest.fn() };
methodQuery.sort.mockReturnValue(methodQuery);

const PaymentMethod = {
  findById: jest.fn(),
  find: jest.fn(),
  create: jest.fn(),
  findByIdAndUpdate: jest.fn(),
};

jest.unstable_mockModule('../../src/modules/payment-methods/payment-method.model.js', () => ({
  PaymentMethod,
}));

const paymentQuery = { populate: jest.fn(), sort: jest.fn() };
paymentQuery.sort.mockReturnValue(paymentQuery);
paymentQuery.populate.mockReturnValue(paymentQuery);
const paymentSave = jest.fn();

function PaymentDocument(data) {
  this.data = data;
  this.save = paymentSave;
}

PaymentDocument.findById = jest.fn();
PaymentDocument.find = jest.fn();
PaymentDocument.findOne = jest.fn();

jest.unstable_mockModule('../../src/modules/payments/payment.model.js', () => ({
  Payment: PaymentDocument,
}));

const { paymentMethodsRepository } = await import(
  '../../src/modules/payment-methods/payment-methods.repository.js'
);
const { paymentsRepository } = await import('../../src/modules/payments/payments.repository.js');

describe('billing foundation repositories', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    methodQuery.sort.mockReturnValue(methodQuery);
    paymentQuery.sort.mockReturnValue(paymentQuery);
    paymentQuery.populate.mockReturnValue(paymentQuery);
  });

  test('selects active payment methods only for new payment requests', () => {
    PaymentMethod.find.mockReturnValue(methodQuery);

    expect(paymentMethodsRepository.findActive()).toBe(methodQuery);
    expect(PaymentMethod.find).toHaveBeenCalledWith({ status: 'Active' });
    expect(methodQuery.sort).toHaveBeenCalledWith({ createdAt: -1 });
  });

  test('updates payment method status with Mongoose validation enabled', () => {
    PaymentMethod.findByIdAndUpdate.mockReturnValue('update-query');

    expect(paymentMethodsRepository.setStatus('method-id', 'Inactive')).toBe('update-query');
    expect(PaymentMethod.findByIdAndUpdate).toHaveBeenCalledWith(
      'method-id',
      { $set: { status: 'Inactive' } },
      { new: true, runValidators: true },
    );
  });

  test('creates payments with an optional MongoDB session', () => {
    const data = { transactionReference: 'TX-100' };
    const options = { session: 'mongo-session' };
    paymentSave.mockReturnValue('saved-payment');

    expect(paymentsRepository.create(data, options)).toBe('saved-payment');
    expect(paymentSave).toHaveBeenCalledWith(options);
  });

  test('queries manager payment history and pending requests independently of subscription status', () => {
    PaymentDocument.find.mockReturnValue(paymentQuery);
    PaymentDocument.findOne.mockReturnValue('pending-query');

    expect(paymentsRepository.findByManagerId('manager-id')).toBe(paymentQuery);
    expect(PaymentDocument.find).toHaveBeenCalledWith({ managerId: 'manager-id' });
    expect(paymentQuery.sort).toHaveBeenCalledWith({ submittedAt: -1 });

    expect(paymentsRepository.findPendingBySubscriptionId('subscription-id')).toBe('pending-query');
    expect(PaymentDocument.findOne).toHaveBeenCalledWith({
      subscriptionId: 'subscription-id',
      status: 'Pending',
    });
  });
});
