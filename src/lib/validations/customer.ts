import { z } from 'zod';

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
  address: AddressSchema
});

export const CustomerUpdateSchema = CustomerSchema.partial().extend({
  address: AddressSchema.optional()
});

export const CustomerSearchSchema = z.object({
  search: z.string().optional(),
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20)
});

export type CustomerInput = z.infer<typeof CustomerSchema>;
export type CustomerUpdateInput = z.infer<typeof CustomerUpdateSchema>;
export type CustomerSearchInput = z.infer<typeof CustomerSearchSchema>;