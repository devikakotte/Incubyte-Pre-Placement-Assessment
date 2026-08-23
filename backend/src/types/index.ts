export type UserRole = 'CUSTOMER' | 'ADMIN';

export interface UserRow {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  created_at: Date;
  updated_at: Date;
}

export interface PublicUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  createdAt: Date;
}

export interface VehicleRow {
  id: number;
  make: string;
  model: string;
  category: string;
  price: string; // NUMERIC comes back from pg as string
  quantity: number;
  year: number | null;
  fuel_type: string | null;
  transmission: string | null;
  mileage: string | null; // NUMERIC comes back from pg as string
  engine: string | null;
  seating_capacity: number | null;
  image_url: string | null;
  description: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface Vehicle {
  id: number;
  make: string;
  model: string;
  category: string;
  price: number;
  quantity: number;
  year: number | null;
  fuelType: string | null;
  transmission: string | null;
  mileage: number | null;
  engine: string | null;
  seatingCapacity: number | null;
  imageUrl: string | null;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface PurchaseRow {
  id: number;
  user_id: number;
  vehicle_id: number;
  price_at_purchase: string;
  purchased_at: Date;
}

export interface Purchase {
  id: number;
  userId: number;
  vehicleId: number;
  priceAtPurchase: number;
  purchasedAt: Date;
}

export interface AuthTokenPayload {
  userId: number;
  role: UserRole;
}

// Augment Express's Request type with the authenticated user, attached
// by the JWT auth middleware.
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthTokenPayload;
    }
  }
}
