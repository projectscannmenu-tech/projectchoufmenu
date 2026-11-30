import { Establishment } from './establishments.model.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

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

  findForAdmin({ search, type, managerId, managerIds } = {}) {
    const filter = {};
    if (type) filter.type = { $regex: `^${escapeRegex(type)}$`, $options: 'i' };
    if (managerId) filter.managerId = managerId;
    else if (managerIds) filter.managerId = { $in: managerIds };
    if (search) {
      const searchExpression = { $regex: escapeRegex(search), $options: 'i' };
      filter.$or = ['name', 'type', 'description', 'address', 'phone', 'email', 'slug']
        .map((field) => ({ [field]: searchExpression }));
    }

    return Establishment.find(filter)
      .select('name type description address phone email location logoUrl photoUrl managerId slug createdAt updatedAt')
      .populate({ path: 'managerId', select: 'fullName email phone status' })
      .sort({ createdAt: -1 });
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
  async deleteById(id, options = {}) {
  return Establishment.findByIdAndDelete(id, options);
},
};

