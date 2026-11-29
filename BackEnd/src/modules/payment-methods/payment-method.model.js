import mongoose from 'mongoose';
import { PaymentMethodStatus, PaymentMethodType } from '../../shared/constants/statuses.js';

const paymentMethodSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  type: { type: String, enum: Object.values(PaymentMethodType), required: true },
  instructions: { type: String, required: true, trim: true, maxlength: 4000 },
  status: {
    type: String,
    enum: Object.values(PaymentMethodStatus),
    default: PaymentMethodStatus.ACTIVE,
    required: true,
  },
}, { timestamps: true, collection: 'paymentMethods' });

paymentMethodSchema.index({ status: 1, createdAt: -1 });

export const PaymentMethod = mongoose.models.PaymentMethod
  ?? mongoose.model('PaymentMethod', paymentMethodSchema);
