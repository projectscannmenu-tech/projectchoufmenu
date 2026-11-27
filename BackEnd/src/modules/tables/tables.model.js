import mongoose from 'mongoose';

const tableSchema = new mongoose.Schema({
  establishmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Establishment',
    required: true,
  },
  tableNumber: { type: String, required: true, trim: true },
  qrCodeUrl: { type: String, trim: true },
  qrImageUrl: { type: String, trim: true },
}, { timestamps: true });

tableSchema.index(
  { establishmentId: 1, tableNumber: 1 },
  { unique: true, name: 'establishment_table_number_unique' },
);

export const Table = mongoose.models.Table ?? mongoose.model('Table', tableSchema);

