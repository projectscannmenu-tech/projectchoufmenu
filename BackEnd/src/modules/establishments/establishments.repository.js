import { Establishment } from './establishments.model.js';

export const establishmentsRepository = {
  findById(id) {
    return Establishment.findById(id);
  },

  findBySlug(slug) {
    return Establishment.findOne({ slug });
  },

  findByManager(managerId) {
    return Establishment.find({ managerId }).sort({ createdAt: -1 });
  },

  create(data, { session } = {}) {
    return new Establishment(data).save({ session });
  },

  updateById(id, changes) {
    return Establishment.findByIdAndUpdate(id, changes, {
      new: true,
      runValidators: true,
    });
  },
};

