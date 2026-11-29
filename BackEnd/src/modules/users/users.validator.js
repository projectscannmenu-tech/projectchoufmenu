import { z } from 'zod';
import { UserStatus } from '../../shared/constants/roles.js';

const userId = z.string().regex(/^[a-f\d]{24}$/i);

export const managerIdSchema = z.object({
  params: z.object({ userId }),
});

export const listManagersQuerySchema = z.object({
  query: z.object({
    search: z.string().trim().min(1).max(120).optional(),
    status: z.enum(Object.values(UserStatus)).optional(),
  }).strict(),
});

export const updateUserStatusSchema = z.object({
  params: z.object({ userId }),
  body: z.object({
    status: z.enum(Object.values(UserStatus)),
  }).strict(),
});
const token = z.string().regex(/^[a-f\d]{64}$/i);

export const createWaiterSchema = z.object({
  params: z.object({ establishmentId: userId }),
  body: z.object({
    fullName: z.string().trim().min(1).max(120),
    email: z.string().trim().email().max(254).transform((v) => v.toLowerCase()),
  }).strict(),
});

export const updateWaiterSchema = z.object({
  params: z.object({ establishmentId: userId, userId }),
  body: z.object({
    fullName: z.string().trim().min(1).max(120).optional(),
    status: z.enum(Object.values(UserStatus)).optional(),
  }).strict().refine((v) => Object.keys(v).length > 0, 'At least one field is required'),
});

export const waiterIdSchema = z.object({
  params: z.object({ establishmentId: userId, userId }),
});

export const invitationTokenSchema = z.object({ params: z.object({ token }) });

export const acceptInvitationSchema = z.object({
  params: z.object({ token }),
  body: z.object({ password: z.string().min(8).max(128) }).strict(),
});
