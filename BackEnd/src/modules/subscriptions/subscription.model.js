import mongoose from 'mongoose';
import { SubscriptionStatus } from '../../shared/constants/statuses.js';

const subscriptionSchema = new mongoose.Schema({
  establishmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Establishment',
    required: true,
    index: true,
  },
  planId: { type: mongoose.Schema.Types.ObjectId, ref: 'SubscriptionPlan', required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  status: {
    type: String,
    enum: Object.values(SubscriptionStatus),
    default: SubscriptionStatus.PENDING,
    required: true,
  },
}, { timestamps: true });

subscriptionSchema.index({ establishmentId: 1, status: 1 });
subscriptionSchema.index({ planId: 1, status: 1 });
subscriptionSchema.index({ status: 1, endDate: 1 });

export const Subscription = mongoose.models.Subscription
  ?? mongoose.model('Subscription', subscriptionSchema);

