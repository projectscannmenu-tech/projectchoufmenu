import mongoose from 'mongoose';
import { PaymentMethodType, PaymentStatus } from '../../shared/constants/statuses.js';
import { offerSnapshotSchema } from '../subscription-plans/offer-snapshot.schema.js';

const paymentMethodSnapshotSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  type: { type: String, enum: Object.values(PaymentMethodType), required: true },
  instructions: { type: String, required: true, trim: true },
}, { _id: false });

const paymentSchema = new mongoose.Schema({
  subscriptionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subscription',
    required: true,
  },
  establishmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Establishment',
    required: true,
  },
  managerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  paymentMethodId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PaymentMethod',
    required: true,
  },
  paymentMethodSnapshot: { type: paymentMethodSnapshotSchema, required: true },
  offerSnapshot: { type: offerSnapshotSchema, required: true },
  transactionReference: { type: String, required: true, trim: true, maxlength: 160 },
  status: {
    type: String,
    enum: Object.values(PaymentStatus),
    default: PaymentStatus.PENDING,
    required: true,
  },
  submittedAt: { type: Date, default: Date.now, required: true },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required() {
      return this.status !== PaymentStatus.PENDING;
    },
  },
  reviewedAt: {
    type: Date,
    required() {
      return this.status !== PaymentStatus.PENDING;
    },
  },
  rejectionReason: {
    type: String,
    trim: true,
    maxlength: 2000,
    required() {
      return this.status === PaymentStatus.REJECTED;
    },
  },
}, { timestamps: true, collection: 'payments' });

paymentSchema.index(
  { subscriptionId: 1, status: 1 },
  {
    unique: true,
    partialFilterExpression: { status: PaymentStatus.PENDING },
    name: 'one_pending_payment_per_subscription',
  },
);
paymentSchema.index({ subscriptionId: 1, submittedAt: -1 });
paymentSchema.index({ establishmentId: 1, submittedAt: -1 });
paymentSchema.index({ managerId: 1, submittedAt: -1 });
paymentSchema.index({ status: 1, submittedAt: -1 });

export const Payment = mongoose.models.Payment
  ?? mongoose.model('Payment', paymentSchema);
