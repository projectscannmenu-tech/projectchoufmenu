import { z } from 'zod';
import { SubscriptionPlanStatus } from '../../shared/constants/statuses.js';
import { TND_AMOUNT_PATTERN } from '../../shared/constants/currency.js';

const planFields = {
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(2000).optional(),
  price: z.string().regex(TND_AMOUNT_PATTERN).max(32),
  durationInMonths: z.union([z.literal(1), z.literal(12)]),
  features: z.array(z.string().trim().min(1).max(200)),
  status: z.enum(Object.values(SubscriptionPlanStatus)).optional(),
};
const planId = z.string().regex(/^[a-f\d]{24}$/i);
export const createPlanSchema = z.object({ body: z.object(planFields).strict() });
export const updatePlanSchema = z.object({
  params: z.object({ planId }),
  body: z.object({
    name: planFields.name.optional(),
    description: planFields.description,
    price: planFields.price.optional(),
    durationInMonths: planFields.durationInMonths.optional(),
    features: planFields.features.optional(),
    status: planFields.status,
  }).strict().refine((value) => Object.keys(value).length > 0, 'At least one field is required'),
});
export const planIdSchema = z.object({ params: z.object({ planId }) });

