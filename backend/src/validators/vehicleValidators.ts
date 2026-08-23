import { z } from 'zod';

// Shared set of extended, optional catalog fields. Kept separate so the
// core kata-required fields (make, model, category, price, quantity)
// stay clearly distinguishable from the "nice to have" detail fields.
const extendedFields = {
  year: z
    .number({ invalid_type_error: 'Year must be a number' })
    .int('Year must be a whole number')
    .min(1900, 'Year must be 1900 or later')
    .max(2100, 'Year must be a realistic year')
    .optional(),
  fuelType: z.string().trim().min(1).optional(),
  transmission: z.string().trim().min(1).optional(),
  mileage: z
    .number({ invalid_type_error: 'Mileage must be a number' })
    .min(0, 'Mileage cannot be negative')
    .optional(),
  engine: z.string().trim().min(1).optional(),
  seatingCapacity: z
    .number({ invalid_type_error: 'Seating capacity must be a number' })
    .int('Seating capacity must be a whole number')
    .positive('Seating capacity must be a positive number')
    .optional(),
  imageUrl: z.string().trim().url('Image URL must be a valid URL').optional(),
  description: z.string().trim().max(2000, 'Description is too long').optional()
};

export const createVehicleSchema = z.object({
  make: z.string().trim().min(1, 'Make is required'),
  model: z.string().trim().min(1, 'Model is required'),
  category: z.string().trim().min(1, 'Category is required'),
  price: z.number({ invalid_type_error: 'Price must be a number' }).min(0, 'Price cannot be negative'),
  quantity: z
    .number({ invalid_type_error: 'Quantity must be a number' })
    .int('Quantity must be a whole number')
    .min(0, 'Quantity cannot be negative')
    .optional()
    .default(0),
  ...extendedFields
});

export const updateVehicleSchema = z
  .object({
    make: z.string().trim().min(1).optional(),
    model: z.string().trim().min(1).optional(),
    category: z.string().trim().min(1).optional(),
    price: z.number().min(0, 'Price cannot be negative').optional(),
    quantity: z.number().int().min(0, 'Quantity cannot be negative').optional(),
    ...extendedFields
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided to update a vehicle'
  });

export const restockSchema = z.object({
  quantity: z
    .number({ invalid_type_error: 'Quantity must be a number' })
    .int('Quantity must be a whole number')
    .positive('Quantity must be a positive number')
});

export const searchVehiclesSchema = z.object({
  make: z.string().trim().optional(),
  model: z.string().trim().optional(),
  category: z.string().trim().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  // `availability`: filter by stock state.
  //   'inStock'    -> quantity > 0
  //   'outOfStock' -> quantity = 0
  availability: z.enum(['inStock', 'outOfStock']).optional(),
  // Sorting: sortBy picks the column, sortOrder the direction. Defaults
  // are applied in the service layer (newest first) when omitted.
  sortBy: z.enum(['price', 'createdAt']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional()
});

export type CreateVehicleInput = z.infer<typeof createVehicleSchema>;
export type UpdateVehicleInput = z.infer<typeof updateVehicleSchema>;
export type RestockInput = z.infer<typeof restockSchema>;
export type SearchVehiclesInput = z.infer<typeof searchVehiclesSchema>;
