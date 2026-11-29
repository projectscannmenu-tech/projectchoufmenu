import { Order } from './orders.model.js';
import { OrderStatus } from '../../shared/constants/statuses.js';

function populateOrder(query) {
  return query
    .populate({ path: 'tableId', select: 'tableNumber' })
    .populate({ path: 'waiterId', select: 'fullName email' });
}

export const ordersRepository = {
  findForEstablishment(establishmentId, filters = {}) {
    const query = { establishmentId };
    if (filters.status) query.status = filters.status;
    if (filters.tableId) query.tableId = filters.tableId;
    if (filters.waiterId) query.waiterId = filters.waiterId;
    return populateOrder(Order.find(query)).sort({ createdAt: -1 });
  },

  findHistory(establishmentId) {
    return populateOrder(Order.find({
      establishmentId,
      status: { $in: [OrderStatus.SERVED, OrderStatus.REJECTED, OrderStatus.CANCELLED] },
    })).sort({ createdAt: -1 });
  },

  findByIdForEstablishment(orderId, establishmentId) {
    return populateOrder(Order.findOne({ _id: orderId, establishmentId }));
  },

  findForTable(establishmentId, tableId) {
    return populateOrder(Order.find({ establishmentId, tableId })).sort({ createdAt: -1 });
  },

  create(data) {
    return Order.create(data);
  },

  transition(orderId, establishmentId, expectedStatus, status, changes = {}) {
    return populateOrder(Order.findOneAndUpdate(
      { _id: orderId, establishmentId, status: expectedStatus },
      { $set: { status, ...changes } },
      { new: true, runValidators: true },
    ));
  },
};
