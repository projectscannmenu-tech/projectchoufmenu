import { User } from './users.model.js';
import { Establishment } from '../establishments/establishments.model.js';
import { UserRole, UserStatus } from '../../shared/constants/roles.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const usersRepository = {
  findById(id) {
    return User.findById(id);
  },

  findByEmail(email) {
    return User.findOne({ email }).select('+passwordHash');
  },

  findWaitersByEstablishmentId(establishmentId) {
    return User.find({ role: UserRole.WAITER, establishmentId })
      .select('fullName email phone role status establishmentId createdAt')
      .sort({ createdAt: -1 });
  },

  findWaiterById(userId, establishmentId) {
    return User.findOne({
      _id: userId,
      role: UserRole.WAITER,
      establishmentId,
    }).select('fullName email phone role status establishmentId createdAt');
  },

  updateWaiter(userId, establishmentId, changes) {
    return User.findOneAndUpdate(
      { _id: userId, role: UserRole.WAITER, establishmentId },
      { $set: changes },
      { new: true, runValidators: true },
    ).select('fullName email phone role status establishmentId createdAt');
  },

  findManagers({ search, status } = {}) {
    const filter = { role: UserRole.MANAGER };
    if (status) filter.status = status;
    if (search) {
      const expression = { $regex: escapeRegex(search), $options: 'i' };
      filter.$or = ['fullName', 'email', 'phone'].map((field) => ({ [field]: expression }));
    }
    return User.find(filter)
      .select('fullName email phone status createdAt')
      .sort({ createdAt: -1 });
  },

  findManagerById(userId) {
    return User.findOne({ _id: userId, role: UserRole.MANAGER })
      .select('fullName email phone status createdAt')
      .lean();
  },

  findEstablishmentsByManagerId(managerId) {
    return Establishment.find({ managerId })
      .select('name type description address phone email location logoUrl photoUrl slug createdAt updatedAt')
      .sort({ createdAt: -1 })
      .lean();
  },

  updateManagerStatus(userId, status) {
    return User.findOneAndUpdate(
      { _id: userId, role: UserRole.MANAGER },
      { $set: { status } },
      { new: true, runValidators: true },
    ).select('fullName email phone status createdAt');
  },

  disableManager(userId) {
    return User.findOneAndUpdate(
      { _id: userId, role: UserRole.MANAGER },
      { $set: { status: UserStatus.DISABLED } },
      { new: true, runValidators: true },
    )
      .select('fullName email phone status createdAt')
      .lean();
  },

  create(data, options = {}) {
    return User.create([data], options).then(([user]) => user);
  },

  addEstablishment(userId, establishmentId, session) {
    return User.updateOne(
      { _id: userId, role: 'Manager' },
      { $addToSet: { establishmentIds: establishmentId } },
      { session },
    );
  },
  async removeEstablishment(userId, establishmentId, session) {
  return User.updateOne(
    { _id: userId },
    { $pull: { establishments: establishmentId } },
    { session },
  );
},
};

