import { z } from 'zod';

const objectId = z.string().regex(/^[a-f\d]{24}$/i);
const categoryFields = {
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(1000).optional(),
  displayOrder: z.number().int().min(0).optional(),
};

export const categoryIdSchema = z.object({ params: z.object({ categoryId: objectId }) });
export const createCategorySchema = z.object({
  params: z.object({ establishmentId: objectId }),
  body: z.object(categoryFields).strict(),
});
export const updateCategorySchema = z.object({
  params: z.object({ establishmentId: objectId, categoryId: objectId }),
  body: z.object({
    name: categoryFields.name.optional(),
    description: categoryFields.description,
    displayOrder: categoryFields.displayOrder,
  }).strict().refine((value) => Object.keys(value).length > 0, 'At least one field is required'),
});

