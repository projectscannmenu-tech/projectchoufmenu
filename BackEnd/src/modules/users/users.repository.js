import { User } from './users.model.js';
import { UserRole } from '../../shared/constants/roles.js';

export const usersRepository = {
  findById(id) {
    return User.findById(id);
  },

  findByEmail(email) {
    return User.findOne({ email }).select('+passwordHash');
  },

  findManagers() {
    return User.find({ role: UserRole.MANAGER })
      .select('fullName email phone status createdAt')
      .sort({ createdAt: -1 });
  },

  updateManagerStatus(userId, status) {
    return User.findOneAndUpdate(
      { _id: userId, role: UserRole.MANAGER },
      { $set: { status } },
      { new: true, runValidators: true },
    ).select('fullName email phone status createdAt');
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
};

