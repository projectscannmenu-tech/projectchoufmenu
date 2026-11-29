import { z } from 'zod';

const locationSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
}).strict();

export const adminEstablishmentsQuerySchema = z.object({
  query: z.object({
    search: z.string().trim().min(1).max(120).optional(),
    type: z.string().trim().min(1).max(80).optional(),
    managerId: z.string().regex(/^[a-f\d]{24}$/i).optional(),
  }).strict(),
});

export const createEstablishmentSchema = z.object({
  body: z.object({
    name: z.string().trim().min(1).max(160),
    type: z.string().trim().min(1).max(80),
    description: z.string().trim().max(2000).optional(),
    address: z.string().trim().min(1).max(500),
    phone: z.string().trim().max(40).optional(),
    email: z.string().trim().email().max(254).nullable().optional(),
    location: locationSchema.nullable().optional(),
    logoUrl: z.string().url().nullable().optional(),
    photoUrl: z.string().url().nullable().optional(),
  }).strict(),
});

export const updateEstablishmentSchema = z.object({
  params: z.object({
    establishmentId: z.string().regex(/^[a-f\d]{24}$/i),
  }),
  body: z.object({
    name: z.string().trim().min(1).max(160).optional(),
    type: z.string().trim().min(1).max(80).optional(),
    description: z.string().trim().max(2000).optional(),
    address: z.string().trim().min(1).max(500).optional(),
    phone: z.string().trim().max(40).optional(),
    email: z.string().trim().email().max(254).nullable().optional(),
    location: locationSchema.nullable().optional(),
    logoUrl: z.string().url().nullable().optional(),
    photoUrl: z.string().url().nullable().optional(),
  }).strict().refine((value) => Object.keys(value).length > 0, 'At least one field is required'),
});

export const establishmentIdSchema = z.object({
  params: z.object({
    establishmentId: z.string().regex(/^[a-f\d]{24}$/i),
  }),
});

