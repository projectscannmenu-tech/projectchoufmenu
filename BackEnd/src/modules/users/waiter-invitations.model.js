import mongoose from 'mongoose';

const invitationSchema = new mongoose.Schema({
  establishmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Establishment', required: true, index: true },
  invitedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  fullName: { type: String, required: true, trim: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  tokenHash: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true },
  status: { type: String, enum: ['pending', 'accepted', 'revoked'], default: 'pending' },
}, { timestamps: true });

invitationSchema.index({ establishmentId: 1, email: 1, status: 1 });
// MongoDB supprime les invitations 30 jours après expiration
invitationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 30 });

export const WaiterInvitation = mongoose.models.WaiterInvitation
  ?? mongoose.model('WaiterInvitation', invitationSchema);