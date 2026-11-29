import { asyncHandler } from '../../shared/utils/async-handler.js';
import { sendSuccess } from '../../shared/utils/api-response.js';
import { productsService } from './products.service.js';

export const listProducts = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    data: await productsService.list(
      req.params.establishmentId,
      req.validated?.query ?? {},
    ),
  })
));

export const createProduct = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    statusCode: 201,
    message: 'Product created',
    data: await productsService.create(req.params.establishmentId, req.body),
  })
));

export const updateProduct = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    message: 'Product updated',
    data: await productsService.update(
      req.params.establishmentId,
      req.params.productId,
      req.body,
    ),
  })
));

export const deleteProduct = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    message: 'Product deleted',
    data: await productsService.delete(req.params.establishmentId, req.params.productId),
  })
));

export const updateProductAvailability = asyncHandler(async (req, res) => (
  sendSuccess(res, {
    message: 'Product availability updated',
    data: await productsService.setAvailability(
      req.params.establishmentId,
      req.params.productId,
      req.body.isAvailable,
    ),
  })
));

