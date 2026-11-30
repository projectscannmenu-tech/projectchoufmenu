import { Category } from './categories.model.js';

async function nextDisplayOrder(establishmentId) {
  const last = await Category.findOne({ establishmentId })
    .sort({ displayOrder: -1 })
    .select('displayOrder')
    .lean();
  return last ? last.displayOrder + 1 : 0;
}

// Si l'ordre demandé est déjà pris, on décale les catégories suivantes de +1.
async function makeRoom(establishmentId, displayOrder, excludeId) {
  const filter = { establishmentId, displayOrder };
  if (excludeId) filter._id = { $ne: excludeId };

  const taken = await Category.exists(filter);
  if (!taken) return;

  const shiftFilter = { establishmentId, displayOrder: { $gte: displayOrder } };
  if (excludeId) shiftFilter._id = { $ne: excludeId };
  await Category.updateMany(shiftFilter, { $inc: { displayOrder: 1 } });
}

export const categoriesService = {
  async create(establishmentId, input) {
    let displayOrder = input.displayOrder;
    if (displayOrder === undefined) {
      displayOrder = await nextDisplayOrder(establishmentId);
    } else {
      await makeRoom(establishmentId, displayOrder);
    }

    return Category.create({
      establishmentId,
      name: input.name,
      description: input.description,
      displayOrder,
    });
  },

  async list(establishmentId) {
    return Category.find({ establishmentId })
      .sort({ displayOrder: 1, createdAt: 1 })
      .lean();
  },

  async update(establishmentId, categoryId, input) {
    if (input.displayOrder !== undefined) {
      await makeRoom(establishmentId, input.displayOrder, categoryId);
    }

    const category = await Category.findOneAndUpdate(
      { _id: categoryId, establishmentId },
      { $set: input },
      { new: true, runValidators: true },
    ).lean();

    if (!category) {
      const error = new Error('Category not found.');
      error.statusCode = 404;
      throw error;
    }
    return category;
  },

  async delete(establishmentId, categoryId) {
    const category = await Category.findOneAndDelete({ _id: categoryId, establishmentId });
    if (!category) {
      const error = new Error('Category not found.');
      error.statusCode = 404;
      throw error;
    }
    return category;
  },
};