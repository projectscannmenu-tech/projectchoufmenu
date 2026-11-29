import { z } from 'zod';
import { PaymentMethodStatus, PaymentMethodType } from '../../shared/constants/statuses.js';

const methodId = z.string().regex(/^[a-f\d]{24}$/i);
const paymentMethodFields = {
  name: z.string().trim().min(1).max(120),
  type: z.enum(Object.values(PaymentMethodType)),
  instructions: z.string().trim().min(1).max(4000),
  status: z.enum(Object.values(PaymentMethodStatus)).optional(),
};

export const createPaymentMethodSchema = z.object({
  body: z.object({
    name: paymentMethodFields.name,
    type: paymentMethodFields.type,
    instructions: paymentMethodFields.instructions,
    status: paymentMethodFields.status,
  }).strict(),
});

export const updatePaymentMethodSchema = z.object({
  params: z.object({ methodId }),
  body: z.object({
    name: paymentMethodFields.name.optional(),
    type: paymentMethodFields.type.optional(),
    instructions: paymentMethodFields.instructions.optional(),
    status: paymentMethodFields.status,
  }).strict().refine((value) => Object.keys(value).length > 0, 'At least one field is required'),
});

export const updatePaymentMethodStatusSchema = z.object({
  params: z.object({ methodId }),
  body: z.object({
    status: z.enum(Object.values(PaymentMethodStatus)),
  }).strict(),
});

export const paymentMethodIdSchema = z.object({ params: z.object({ methodId }) });
