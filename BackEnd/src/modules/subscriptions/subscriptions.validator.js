import { z } from 'zod';
import { SubscriptionStatus } from '../../shared/constants/statuses.js';

const subscriptionId = z.string().regex(/^[a-f\d]{24}$/i);
const filterStatus = z.enum([...Object.values(SubscriptionStatus), 'Inactive']);

export const listSubscriptionsQuerySchema = z.object({
  query: z.object({
    status: filterStatus.optional(),
    search: z.string().trim().min(1).max(120).optional(),
  }).strict(),
});

export const subscriptionIdSchema = z.object({
  params: z.object({ subscriptionId }),
});

export const updateSubscriptionStatusSchema = z.object({
  params: z.object({ subscriptionId }),
  body: z.object({
    status: z.enum([
      SubscriptionStatus.ACTIVE,
      SubscriptionStatus.SUSPENDED,
      SubscriptionStatus.CANCELLED,
    ]),
  }).strict(),
});

export const updateSubscriptionPlanSchema = z.object({
  params: z.object({ subscriptionId }),
  body: z.object({ planId: subscriptionId }).strict(),
});

export const createManagerSubscriptionSchema = z.object({
  body: z.object({
    establishmentId: subscriptionId,
    planId: subscriptionId,
  }).strict(),
});

export const requestRenewalSchema = z.object({
  params: z.object({ subscriptionId }),
  body: z.object({
    planId: subscriptionId,
  }).strict(),
});

