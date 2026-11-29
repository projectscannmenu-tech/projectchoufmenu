import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  establishmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Establishment',
    required: true,
    index: true,
  },
  categoryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true,
    index: true,
  },
  name: { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  price: {
    type: mongoose.Schema.Types.Decimal128,
    required: true,
    validate: {
      validator: (value) => Number.isFinite(Number(value.toString())) && Number(value.toString()) >= 0,
      message: 'Price must be a non-negative decimal amount',
    },
  },
  imageUrl: [{ type: String, trim: true }],
  isAvailable: { type: Boolean, default: true, required: true },
}, { timestamps: true });

productSchema.index({ establishmentId: 1, categoryId: 1 });
productSchema.index({ establishmentId: 1, isAvailable: 1 });
productSchema.index({ establishmentId: 1, categoryId: 1, isAvailable: 1 });
productSchema.index({ establishmentId: 1, name: 1 });

export const Product = mongoose.models.Product ?? mongoose.model('Product', productSchema);

