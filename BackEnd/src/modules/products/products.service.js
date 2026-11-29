
import { Product } from './products.model.js';
import { Category } from '../categories/categories.model.js';

function createNotFoundError(message) {
  const error = new Error(message);
  error.statusCode = 404;
  return error;
}

// Vérifier que la catégorie appartient bien à l'établissement
async function verifyCategoryOwnership(establishmentId, categoryId) {
  const category = await Category.findOne({
    _id: categoryId,
    establishmentId,
  }).lean();

  if (!category) {
    throw createNotFoundError(
      'Category not found in this establishment.'
    );
  }

  return category;
}

export const productsService = {
  // CREATE
  async create(establishmentId, input) {
    await verifyCategoryOwnership(
      establishmentId,
      input.categoryId
    );

    const product = await Product.create({
      establishmentId,
      categoryId: input.categoryId,
      name: input.name,
      description: input.description,
      price: input.price,
      imageUrl: input.imageUrl ?? [],
      isAvailable: input.isAvailable ?? true,
    });

    return product;
  },

  // READ
  async list(establishmentId) {
    return Product.find({ establishmentId })
      .populate('categoryId', 'name')
      .sort({ createdAt: -1 })
      .lean();
  },

  // UPDATE
  async update(establishmentId, productId, input) {
    // Si le Manager change la catégorie, vérifier son appartenance
    if (input.categoryId) {
      await verifyCategoryOwnership(
        establishmentId,
        input.categoryId
      );
    }

    const product = await Product.findOneAndUpdate(
      {
        _id: productId,
        establishmentId,
      },
      {
        $set: input,
      },
      {
        new: true,
        runValidators: true,
      }
    )
      .populate('categoryId', 'name')
      .lean();

    if (!product) {
      throw createNotFoundError('Product not found.');
    }

    return product;
  },

  // UPDATE AVAILABILITY
  async updateAvailability(
    establishmentId,
    productId,
    isAvailable
  ) {
    const product = await Product.findOneAndUpdate(
      {
        _id: productId,
        establishmentId,
      },
      {
        $set: { isAvailable },
      },
      {
        new: true,
        runValidators: true,
      }
    )
      .populate('categoryId', 'name')
      .lean();

    if (!product) {
      throw createNotFoundError('Product not found.');
    }

    return product;
  },

  // DELETE
  async delete(establishmentId, productId) {
    const product = await Product.findOneAndDelete({
      _id: productId,
      establishmentId,
    });

    if (!product) {
      throw createNotFoundError('Product not found.');
    }

    return product;
  },
};
