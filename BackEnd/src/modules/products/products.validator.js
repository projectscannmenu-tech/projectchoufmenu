import { z } from 'zod';

const objectId = z.string().regex(/^[a-f\d]{24}$/i);
const productFields = {
  categoryId: objectId,
  name: z.string().trim().min(1).max(160),
  description: z.string().trim().max(2000).optional(),
  price: z.string().regex(/^\d+(?:\.\d{1,3})?$/, 'Price must use at most three TND decimal places'),
  imageUrl: z.array(z.string().url()).optional(),
  isAvailable: z.boolean().optional(),
};

export const createProductSchema = z.object({
  params: z.object({ establishmentId: objectId }),
  body: z.object(productFields).strict(),
});
export const updateProductSchema = z.object({
  params: z.object({ establishmentId: objectId, productId: objectId }),
  body: z.object({
    categoryId: productFields.categoryId.optional(),
    name: productFields.name.optional(),
    description: productFields.description,
    price: productFields.price.optional(),
    imageUrl: productFields.imageUrl,
    isAvailable: productFields.isAvailable,
  }).strict().refine((value) => Object.keys(value).length > 0, 'At least one field is required'),
});
export const productIdSchema = z.object({
  params: z.object({ establishmentId: objectId, productId: objectId }),
});
export const productAvailabilitySchema = z.object({
  params: z.object({ establishmentId: objectId, productId: objectId }),
  body: z.object({ isAvailable: z.boolean() }).strict(),
});
export const listProductsSchema = z.object({
  params: z.object({ establishmentId: objectId }),
  query: z.object({
    categoryId: objectId.optional(),
    isAvailable: z.enum(['true', 'false']).transform((value) => value === 'true').optional(),
  }).strict(),
});

