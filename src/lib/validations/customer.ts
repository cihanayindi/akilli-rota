import { z } from 'zod';
import { CustomerPriority } from '@prisma/client';

const CoordinatesSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180)
});

const AddressSchema = z.object({
  text: z.string().min(1, 'Address is required'),
  coordinates: CoordinatesSchema,
  method: z.enum(['manual', 'map', 'location', 'link'])
});

export const CustomerSchema = z.object({
  companyName: z.string().min(1, 'Company name is required').max(255),
  contactPerson: z.string().max(255).optional(),
  phone: z.string()
    .regex(/^[\+]?[0-9\s\-\(\)]*$/, 'Invalid phone format')
    .max(20)
    .optional(),
  notes: z.string().optional(),
  address: AddressSchema,
  priority: z.nativeEnum(CustomerPriority).optional(),
  categoryId: z.string().optional()
});

export const CustomerUpdateSchema = CustomerSchema.partial().extend({
  address: AddressSchema.optional()
});

export const CustomerSearchSchema = z.object({
  search: z.string().optional(),
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
  priority: z.nativeEnum(CustomerPriority).optional(),
  categoryId: z.string().optional()
});

// Phase 7 new validation schemas
export const CustomerCategorySchema = z.object({
  name: z.string().min(1, 'Category name is required').max(100),
  description: z.string().max(500).optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Invalid color format').optional()
});

export const VisitHistorySchema = z.object({
  customerId: z.string().min(1, 'Customer ID is required'),
  routeId: z.string().optional(),
  visitDate: z.date(),
  visitType: z.enum(['DELIVERY', 'COLLECTION', 'MEETING', 'MAINTENANCE', 'OTHER']),
  paymentCollected: z.number().min(0).optional(),
  notes: z.string().optional(),
  duration: z.number().int().min(0).optional(),
  success: z.boolean().default(true)
});

export type CustomerInput = z.infer<typeof CustomerSchema>;
export type CustomerUpdateInput = z.infer<typeof CustomerUpdateSchema>;
export type CustomerSearchInput = z.infer<typeof CustomerSearchSchema>;
export type CustomerCategoryInput = z.infer<typeof CustomerCategorySchema>;
export type VisitHistoryInput = z.infer<typeof VisitHistorySchema>;