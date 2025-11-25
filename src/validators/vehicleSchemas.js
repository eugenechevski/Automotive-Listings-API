const { z } = require('zod');

const vehicleBase = {
  title: z.string().min(1, 'Title is required'),
  make: z.string().min(1, 'Make is required'),
  model: z.string().min(1, 'Model is required'),
  year: z.coerce.number().int().gte(1886, 'Year must be realistic'),
  price: z.coerce.number().nonnegative('Price must be positive'),
  mileage: z.coerce.number().nonnegative('Mileage must be positive'),
  images: z.array(z.string().url()).optional(),
  isPublished: z.boolean().optional(),
};

const createVehicleSchema = z.object(vehicleBase);
const updateVehicleSchema = z
  .object(vehicleBase)
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

const queryVehicleSchema = z.object({
  make: z.string().optional(),
  model: z.string().optional(),
  min_price: z.coerce.number().nonnegative().optional(),
  max_price: z.coerce.number().nonnegative().optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().optional(),
  sort: z.string().optional(),
});

module.exports = {
  createVehicleSchema,
  updateVehicleSchema,
  queryVehicleSchema,
};
