
import { categoriesService } from './categories.service.js';

export async function listCategories(req, res, next) {
  try {
    const categories = await categoriesService.list(
      req.params.establishmentId
    );

    res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (error) {
    next(error);
  }
}

export async function createCategory(req, res, next) {
  try {
    const category = await categoriesService.create(
      req.params.establishmentId,
      req.body
    );

    res.status(201).json({
      success: true,
      message: 'Category created successfully.',
      data: category,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateCategory(req, res, next) {
  try {
    const category = await categoriesService.update(
      req.params.establishmentId,
      req.params.categoryId,
      req.body
    );

    res.status(200).json({
      success: true,
      message: 'Category updated successfully.',
      data: category,
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteCategory(req, res, next) {
  try {
    await categoriesService.delete(
      req.params.establishmentId,
      req.params.categoryId
    );

    res.status(200).json({
      success: true,
      message: 'Category deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
}
