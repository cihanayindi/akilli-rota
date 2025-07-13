import { z } from 'zod';

const CoordinatesSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180)
});

export const RouteSchema = z.object({
  name: z.string().max(255).optional(),
  customerIds: z.array(z.string().cuid())
    .min(1, 'At least one customer is required')
    .max(12, 'Maximum 12 customers allowed per route'),
  startLocation: z.union([
    CoordinatesSchema, 
    z.literal('current'),
    z.string().cuid()
  ]).optional()
});

export const RouteUpdateSchema = z.object({
  name: z.string().max(255).optional(),
  status: z.enum(['DRAFT', 'ACTIVE', 'COMPLETED']).optional(),
  totalDistance: z.number().positive().optional(),
  totalDuration: z.number().int().positive().optional(),
  totalPayments: z.number().min(0).optional()
});

export const RouteOptimizationSchema = z.object({
  customerIds: z.array(z.string().cuid())
    .min(1, 'At least one customer is required')
    .max(12, 'Maximum 12 customers allowed per route'),
  startLocation: CoordinatesSchema.optional()
});

export const RouteSearchSchema = z.object({
  status: z.enum(['DRAFT', 'ACTIVE', 'COMPLETED']).optional(),
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20)
});

export type RouteInput = z.infer<typeof RouteSchema>;
export type RouteUpdateInput = z.infer<typeof RouteUpdateSchema>;
export type RouteOptimizationInput = z.infer<typeof RouteOptimizationSchema>;
export type RouteSearchInput = z.infer<typeof RouteSearchSchema>;