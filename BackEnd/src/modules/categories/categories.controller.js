import { asyncHandler } from '../../shared/utils/async-handler.js';
import { sendSuccess } from '../../shared/utils/api-response.js';
import { categoriesService } from './categories.service.js';

export const listCategories = asyncHandler(async (req, res) => (
  sendSuccess(res, { data: await categoriesService.list(req.params.establishmentId) })
));

export const createCategory = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    statusCode: 201,
    message: 'Category created',
    data: await categoriesService.create(req.params.establishmentId, req.body),
  })
));

export const updateCategory = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    message: 'Category updated',
    data: await categoriesService.update(
      req.params.establishmentId,
      req.params.categoryId,
      req.body,
    ),
  })
));

export const deleteCategory = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    message: 'Category deleted',
    data: await categoriesService.delete(req.params.establishmentId, req.params.categoryId),
  })
));

