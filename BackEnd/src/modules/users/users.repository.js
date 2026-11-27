import { User } from './users.model.js';

export const usersRepository = {
  findById(id) {
    return User.findById(id);
  },

  findByEmail(email) {
    return User.findOne({ email }).select('+passwordHash');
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

