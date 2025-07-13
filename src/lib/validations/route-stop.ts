import { z } from 'zod';

export const RouteStopUpdateSchema = z.object({
  status: z.enum(['PENDING', 'COMPLETED', 'SKIPPED']).optional(),
  paymentCollected: z.number().min(0).optional(),
  notes: z.string().optional()
});

export const RouteStopCreateSchema = z.object({
  routeId: z.string().cuid(),
  customerId: z.string().cuid(),
  stopOrder: z.number().int().positive()
});

export type RouteStopUpdateInput = z.infer<typeof RouteStopUpdateSchema>;
export type RouteStopCreateInput = z.infer<typeof RouteStopCreateSchema>;