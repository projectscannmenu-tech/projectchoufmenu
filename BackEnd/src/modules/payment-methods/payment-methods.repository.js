import { PaymentMethod } from './payment-method.model.js';
import { PaymentMethodStatus } from '../../shared/constants/statuses.js';

export const paymentMethodsRepository = {
  findById(methodId) {
    return PaymentMethod.findById(methodId);
  },

  findActive() {
    return PaymentMethod.find({ status: PaymentMethodStatus.ACTIVE }).sort({ createdAt: -1 });
  },

  findAll() {
    return PaymentMethod.find({}).sort({ createdAt: -1 });
  },

  create(data) {
    return PaymentMethod.create(data);
  },

  updateById(methodId, changes) {
    return PaymentMethod.findByIdAndUpdate(methodId, changes, {
      new: true,
      runValidators: true,
    });
  },

  setStatus(methodId, status) {
    return PaymentMethod.findByIdAndUpdate(
      methodId,
      { $set: { status } },
      { new: true, runValidators: true },
    );
  },
};
