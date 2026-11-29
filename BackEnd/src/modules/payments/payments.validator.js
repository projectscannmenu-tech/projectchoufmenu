import { z } from 'zod';
import { PaymentStatus } from '../../shared/constants/statuses.js';

const paymentId = z.string().regex(/^[a-f\d]{24}$/i);
const paymentMethodId = z.string().regex(/^[a-f\d]{24}$/i);
const subscriptionId = z.string().regex(/^[a-f\d]{24}$/i);

export const submitPaymentSchema = z.object({
  params: z.object({ subscriptionId }),
  body: z.object({
    paymentMethodId,
    transactionReference: z.string().trim().min(1).max(160),
  }).strict(),
});

export const listPaymentsQuerySchema = z.object({
  query: z.object({
    status: z.enum(Object.values(PaymentStatus)).optional(),
    search: z.string().trim().min(1).max(120).optional(),
  }).strict(),
});

export const reviewPaymentParamsSchema = z.object({
  params: z.object({ paymentId }),
});

export const reviewPaymentSchema = z.object({
  params: z.object({ paymentId }),
  body: z.object({
    status: z.enum([PaymentStatus.CONFIRMED, PaymentStatus.REJECTED]),
    rejectionReason: z.string().trim().min(1).max(2000).optional(),
  }).strict().refine(
    (value) => value.status !== PaymentStatus.REJECTED || Boolean(value.rejectionReason),
    { message: 'A rejection reason is required when rejecting a payment' },
  ),
});

export const paymentIdSchema = z.object({ params: z.object({ paymentId }) });
