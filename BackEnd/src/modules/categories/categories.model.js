import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
  establishmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Establishment',
    required: true,
    index: true,
  },
  name: { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  displayOrder: { type: Number, default: 0 },
}, { timestamps: true });

categorySchema.index({ establishmentId: 1, displayOrder: 1 });
categorySchema.index({ establishmentId: 1, name: 1 });

export const Category = mongoose.models.Category ?? mongoose.model('Category', categorySchema);

