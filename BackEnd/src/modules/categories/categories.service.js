
import mongoose from 'mongoose';
import { Category } from './categories.model.js';

export const categoriesService = {
  async create(establishmentId, input) {
    const category = await Category.create({
      establishmentId,
      name: input.name,
      description: input.description,
      displayOrder: input.displayOrder ?? 0,
    });

    return category;
  },

  async list(establishmentId) {
    return Category.find({ establishmentId })
      .sort({ displayOrder: 1, createdAt: 1 })
      .lean();
  },

  async update(establishmentId, categoryId, input) {
    const category = await Category.findOneAndUpdate(
      {
        _id: categoryId,
        establishmentId,
      },
      { $set: input },
      {
        new: true,
        runValidators: true,
      },
    ).lean();

    if (!category) {
      const error = new Error('Category not found.');
      error.statusCode = 404;
      throw error;
    }

    return category;
  },

  async delete(establishmentId, categoryId) {
    const category = await Category.findOneAndDelete({
      _id: categoryId,
      establishmentId,
    });

    if (!category) {
      const error = new Error('Category not found.');
      error.statusCode = 404;
      throw error;
    }

    return category;
  },
};
