import { Table } from './tables.model.js';
import { Order } from '../orders/orders.model.js';

export const tablesRepository = {
  findById(tableId) {
    return Table.findById(tableId);
  },

  findForEstablishment(establishmentId) {
    return Table.find({ establishmentId }).sort({ tableNumber: 1 });
  },

  findByIdForEstablishment(tableId, establishmentId) {
    return Table.findOne({ _id: tableId, establishmentId });
  },

  findByIdsForEstablishment(tableIds, establishmentId) {
    return Table.find({ _id: { $in: tableIds }, establishmentId });
  },

  hasOrders(tableId, establishmentId) {
    return Order.exists({ tableId, establishmentId });
  },

  create(establishmentId, tableNumber) {
    return Table.create({ establishmentId, tableNumber });
  },

  update(tableId, establishmentId, tableNumber) {
    return Table.findOneAndUpdate(
      { _id: tableId, establishmentId },
      { $set: { tableNumber } },
      { new: true, runValidators: true },
    );
  },

  delete(tableId, establishmentId) {
    return Table.findOneAndDelete({ _id: tableId, establishmentId });
  },
};
