import { query } from '../config/db';
import { AppError } from '../utils/AppError';
import { toVehicle } from '../utils/mappers';
import { Vehicle, VehicleRow } from '../types';
import {
  CreateVehicleInput,
  SearchVehiclesInput,
  UpdateVehicleInput
} from '../validators/vehicleValidators';

export async function createVehicle(input: CreateVehicleInput): Promise<Vehicle> {
  const result = await query<VehicleRow>(
    `INSERT INTO vehicles
       (make, model, category, price, quantity, year, fuel_type, transmission,
        mileage, engine, seating_capacity, image_url, description)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
     RETURNING *`,
    [
      input.make,
      input.model,
      input.category,
      input.price,
      input.quantity ?? 0,
      input.year ?? null,
      input.fuelType ?? null,
      input.transmission ?? null,
      input.mileage ?? null,
      input.engine ?? null,
      input.seatingCapacity ?? null,
      input.imageUrl ?? null,
      input.description ?? null
    ]
  );

  return toVehicle(result.rows[0]);
}

export async function getAllVehicles(): Promise<Vehicle[]> {
  const result = await query<VehicleRow>('SELECT * FROM vehicles ORDER BY created_at DESC');
  return result.rows.map(toVehicle);
}

export async function getVehicleById(id: number): Promise<Vehicle> {
  const result = await query<VehicleRow>('SELECT * FROM vehicles WHERE id = $1', [id]);
  const row = result.rows[0];

  if (!row) {
    throw AppError.notFound(`Vehicle with id ${id} was not found`);
  }

  return toVehicle(row);
}

// Maps the client-facing sort key to the actual database column, so the
// API surface (camelCase) stays decoupled from the schema (snake_case).
const SORT_COLUMN_MAP: Record<NonNullable<SearchVehiclesInput['sortBy']>, string> = {
  price: 'price',
  createdAt: 'created_at'
};

export async function searchVehicles(filters: SearchVehiclesInput): Promise<Vehicle[]> {
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (filters.make) {
    params.push(`%${filters.make}%`);
    conditions.push(`make ILIKE $${params.length}`);
  }

  if (filters.model) {
    params.push(`%${filters.model}%`);
    conditions.push(`model ILIKE $${params.length}`);
  }

  if (filters.category) {
    params.push(`%${filters.category}%`);
    conditions.push(`category ILIKE $${params.length}`);
  }

  if (filters.minPrice !== undefined) {
    params.push(filters.minPrice);
    conditions.push(`price >= $${params.length}`);
  }

  if (filters.maxPrice !== undefined) {
    params.push(filters.maxPrice);
    conditions.push(`price <= $${params.length}`);
  }

  if (filters.availability === 'inStock') {
    conditions.push('quantity > 0');
  } else if (filters.availability === 'outOfStock') {
    conditions.push('quantity = 0');
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const sortColumn = SORT_COLUMN_MAP[filters.sortBy ?? 'createdAt'];
  const sortOrder = filters.sortOrder === 'asc' ? 'ASC' : 'DESC';

  const sql = `SELECT * FROM vehicles ${whereClause} ORDER BY ${sortColumn} ${sortOrder}`;

  const result = await query<VehicleRow>(sql, params);
  return result.rows.map(toVehicle);
}

export async function updateVehicle(
  id: number,
  input: UpdateVehicleInput
): Promise<Vehicle> {
  // Ensure the vehicle exists before attempting the update, so we can
  // return a clean 404 rather than a silent no-op.
  await getVehicleById(id);

  const fields: string[] = [];
  const params: unknown[] = [];

  const fieldMap: Record<string, unknown> = {
    make: input.make,
    model: input.model,
    category: input.category,
    price: input.price,
    quantity: input.quantity,
    year: input.year,
    fuel_type: input.fuelType,
    transmission: input.transmission,
    mileage: input.mileage,
    engine: input.engine,
    seating_capacity: input.seatingCapacity,
    image_url: input.imageUrl,
    description: input.description
  };

  for (const [column, value] of Object.entries(fieldMap)) {
    if (value !== undefined) {
      params.push(value);
      fields.push(`${column} = $${params.length}`);
    }
  }

  params.push(id);
  const sql = `UPDATE vehicles SET ${fields.join(', ')} WHERE id = $${params.length} RETURNING *`;

  const result = await query<VehicleRow>(sql, params);
  return toVehicle(result.rows[0]);
}

export async function deleteVehicle(id: number): Promise<void> {
  const result = await query('DELETE FROM vehicles WHERE id = $1', [id]);

  if (result.rowCount === 0) {
    throw AppError.notFound(`Vehicle with id ${id} was not found`);
  }
}
