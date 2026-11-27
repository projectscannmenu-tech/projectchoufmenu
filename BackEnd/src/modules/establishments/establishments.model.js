import mongoose from 'mongoose';

const establishmentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  type: { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  address: { type: String, required: true, trim: true },
  phone: { type: String, trim: true },
  email: { type: String, lowercase: true, trim: true },
  location: {
    latitude: { type: Number },
    longitude: { type: Number },
  },
  logoUrl: { type: String, trim: true },
  photoUrl: { type: String, trim: true },
  managerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
}, { timestamps: true });

establishmentSchema.index({ managerId: 1, createdAt: -1 });

export const Establishment = mongoose.models.Establishment
  ?? mongoose.model('Establishment', establishmentSchema);

