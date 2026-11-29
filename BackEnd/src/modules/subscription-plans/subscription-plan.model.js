import mongoose from 'mongoose';
import { SubscriptionPlanStatus } from '../../shared/constants/statuses.js';
import { TND_AMOUNT_PATTERN } from '../../shared/constants/currency.js';

const subscriptionPlanSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  price: {
    type: mongoose.Schema.Types.Decimal128,
    required: true,
    validate: {
      validator: (value) => TND_AMOUNT_PATTERN.test(value.toString()),
      message: 'TND prices must have at most three decimal places',
    },
  },
  durationInMonths: {
    type: Number,
    required: true,
    enum: [1, 12],
    validate: Number.isInteger,
  },
  features: [{ type: String, trim: true }],
  status: {
    type: String,
    enum: Object.values(SubscriptionPlanStatus),
    default: SubscriptionPlanStatus.ACTIVE,
    required: true,
  },
}, { timestamps: true, collection: 'subscriptionPlans' });

subscriptionPlanSchema.index({ status: 1, createdAt: -1 });

export const SubscriptionPlan = mongoose.models.SubscriptionPlan
  ?? mongoose.model('SubscriptionPlan', subscriptionPlanSchema);

