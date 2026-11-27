import mongoose from 'mongoose';
import { UserRole, UserStatus } from '../../shared/constants/roles.js';

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  phone: { type: String, trim: true },
  role: { type: String, enum: Object.values(UserRole), required: true },
  establishmentIds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Establishment',
  }],
  establishmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Establishment',
  },
  status: {
    type: String,
    enum: Object.values(UserStatus),
    default: UserStatus.PENDING,
    required: true,
  },
}, {
  timestamps: true,
  toJSON: {
    transform(_doc, ret) {
      delete ret.passwordHash;
      delete ret.__v;
      return ret;
    },
  },
});

userSchema.index({ role: 1, status: 1 });
userSchema.index({ establishmentIds: 1 });
userSchema.index({ establishmentId: 1 });
userSchema.pre('validate', function validateRoleEstablishmentScope() {
  if (this.role === UserRole.WAITER && !this.establishmentId) {
    this.invalidate('establishmentId', 'Waiter accounts must belong to an establishment');
  }
  if (this.role !== UserRole.WAITER && this.establishmentId) {
    this.invalidate('establishmentId', 'Only waiter accounts have a single establishmentId');
  }
  if (this.role !== UserRole.MANAGER && this.establishmentIds.length > 0) {
    this.invalidate('establishmentIds', 'Only manager accounts can own establishments');
  }
});

export const User = mongoose.models.User ?? mongoose.model('User', userSchema);

