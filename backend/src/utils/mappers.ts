import { PublicUser, Purchase, PurchaseRow, UserRow, Vehicle, VehicleRow } from '../types';

export function toPublicUser(row: UserRow): PublicUser {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    createdAt: row.created_at
  };
}

export function toVehicle(row: VehicleRow): Vehicle {
  return {
    id: row.id,
    make: row.make,
    model: row.model,
    category: row.category,
    price: parseFloat(row.price),
    quantity: row.quantity,
    year: row.year,
    fuelType: row.fuel_type,
    transmission: row.transmission,
    mileage: row.mileage !== null && row.mileage !== undefined ? parseFloat(row.mileage) : null,
    engine: row.engine,
    seatingCapacity: row.seating_capacity,
    imageUrl: row.image_url,
    description: row.description,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export function toPurchase(row: PurchaseRow): Purchase {
  return {
    id: row.id,
    userId: row.user_id,
    vehicleId: row.vehicle_id,
    priceAtPurchase: parseFloat(row.price_at_purchase),
    purchasedAt: row.purchased_at
  };
}
