import mongoose from 'mongoose';
import { CURRENCY_TND, TND_AMOUNT_PATTERN } from '../../shared/constants/currency.js';

export const offerSnapshotSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  priceTnd: {
    type: mongoose.Schema.Types.Decimal128,
    required: true,
    validate: {
      validator: (value) => TND_AMOUNT_PATTERN.test(value.toString()),
      message: 'TND prices must have at most three decimal places',
    },
  },
  currency: { type: String, enum: [CURRENCY_TND], required: true },
  durationInMonths: { type: Number, enum: [1, 12], required: true },
  features: { type: [String], default: [] },
}, { _id: false });
