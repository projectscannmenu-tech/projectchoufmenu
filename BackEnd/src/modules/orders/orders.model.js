import mongoose from 'mongoose';
import { OrderStatus } from '../../shared/constants/statuses.js';

const orderItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  productName: { type: String, required: true, trim: true },
  unitPrice: {
    type: mongoose.Schema.Types.Decimal128,
    required: true,
    validate: {
      validator: (value) => Number.isFinite(Number(value.toString())) && Number(value.toString()) >= 0,
      message: 'Unit price must be a non-negative decimal amount',
    },
  },
  quantity: { type: Number, required: true, min: 1, validate: Number.isInteger },
  subtotal: {
    type: mongoose.Schema.Types.Decimal128,
    required: true,
    validate: {
      validator: (value) => Number.isFinite(Number(value.toString())) && Number(value.toString()) >= 0,
      message: 'Subtotal must be a non-negative decimal amount',
    },
  },
}, { _id: false });

const orderSchema = new mongoose.Schema({
  establishmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Establishment',
    required: true,
    index: true,
  },
  tableId: { type: mongoose.Schema.Types.ObjectId, ref: 'Table', required: true, index: true },
  items: { type: [orderItemSchema], required: true, validate: [(items) => items.length > 0, 'Order must contain at least one item'] },
  totalAmount: {
    type: mongoose.Schema.Types.Decimal128,
    required: true,
    validate: {
      validator: (value) => Number.isFinite(Number(value.toString())) && Number(value.toString()) >= 0,
      message: 'Order total must be a non-negative decimal amount',
    },
  },
  status: {
    type: String,
    enum: Object.values(OrderStatus),
    default: OrderStatus.PENDING,
    required: true,
  },
  waiterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

orderSchema.index({ establishmentId:  1, createdAt: -1 });
orderSchema.index({ tableId: 1, createdAt: -1 });
orderSchema.index({ establishmentId: 1, status: 1, createdAt: -1 });
orderSchema.index({ waiterId: 1, status: 1 });

export const Order = mongoose.models.Order ?? mongoose.model('Order', orderSchema);

