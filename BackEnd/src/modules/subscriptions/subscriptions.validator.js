import { z } from 'zod';
import { SubscriptionStatus } from '../../shared/constants/statuses.js';

export const updateSubscriptionStatusSchema = z.object({
  params: z.object({ subscriptionId: z.string().regex(/^[a-f\d]{24}$/i) }),
  body: z.object({ status: z.enum(Object.values(SubscriptionStatus)) }).strict(),
});

