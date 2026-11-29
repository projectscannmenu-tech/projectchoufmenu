import { AppError } from '../../shared/errors/app-error.js';
import { PaymentMethodStatus } from '../../shared/constants/statuses.js';
import { paymentMethodsRepository } from './payment-methods.repository.js';

function methodNotFound() {
  return new AppError('Payment method not found', {
    statusCode: 404,
    code: 'PAYMENT_METHOD_NOT_FOUND',
  });
}

export const paymentMethodsService = {
  listForAdmin() {
    return paymentMethodsRepository.findAll();
  },

  listActive() {
    return paymentMethodsRepository.findActive();
  },

  create(input) {
    return paymentMethodsRepository.create(input);
  },

  async update(methodId, changes) {
    const method = await paymentMethodsRepository.updateById(methodId, changes);
    if (!method) throw methodNotFound();
    return method;
  },

  async setStatus(methodId, status) {
    const method = await paymentMethodsRepository.setStatus(methodId, status);
    if (!method) throw methodNotFound();
    return method;
  },

  async deactivate(methodId) {
    return this.setStatus(methodId, PaymentMethodStatus.INACTIVE);
  },
};
