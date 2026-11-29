
import { productsService } from './products.service.js';

// GET products
export async function listProducts(req, res, next) {
  try {
    const products = await productsService.list(
      req.params.establishmentId
    );

    res.status(200).json({
      success: true,
      data: products,
    });
  } catch (error) {
    next(error);
  }
}

// POST product
export async function createProduct(req, res, next) {
  try {
    const product = await productsService.create(
      req.params.establishmentId,
      req.body
    );

    res.status(201).json({
      success: true,
      message: 'Product created successfully.',
      data: product,
    });
  } catch (error) {
    next(error);
  }
}

// PATCH product
export async function updateProduct(req, res, next) {
  try {
    const product = await productsService.update(
      req.params.establishmentId,
      req.params.productId,
      req.body
    );

    res.status(200).json({
      success: true,
      message: 'Product updated successfully.',
      data: product,
    });
  } catch (error) {
    next(error);
  }
}

// PATCH product availability
export async function updateProductAvailability(req, res, next) {
  try {
    const product = await productsService.updateAvailability(
      req.params.establishmentId,
      req.params.productId,
      req.body.isAvailable
    );

    res.status(200).json({
      success: true,
      message: 'Product availability updated successfully.',
      data: product,
    });
  } catch (error) {
    next(error);
  }
}

// DELETE product
export async function deleteProduct(req, res, next) {
  try {
    await productsService.delete(
      req.params.establishmentId,
      req.params.productId
    );

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
}
