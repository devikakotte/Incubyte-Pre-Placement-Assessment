export type UserRole = 'CUSTOMER' | 'ADMIN';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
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
  createdAt: string;
  updatedAt: string;
}

export interface Purchase {
  id: number;
  userId: number;
  vehicleId: number;
  priceAtPurchase: number;
  purchasedAt: string;
}

export interface Order {
  id: number;
  vehicleId: number;
  priceAtPurchase: number;
  purchasedAt: string;
  vehicle: {
    make: string;
    model: string;
    category: string;
    imageUrl: string | null;
  } | null;
  customer?: { id: number; name: string; email: string };
}

export interface ApiSuccess<T> {
  success: true;
  message?: string;
  data: T;
}

export interface ApiError {
  success: false;
  message: string;
}

export interface SearchFilters {
  make?: string;
  model?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  availability?: 'inStock' | 'outOfStock';
  sortBy?: 'price' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

export interface VehicleFormInput {
  make: string;
  model: string;
  category: string;
  price: number;
  quantity: number;
  year?: number;
  fuelType?: string;
  transmission?: string;
  mileage?: number;
  engine?: string;
  seatingCapacity?: number;
  imageUrl?: string;
  description?: string;
}
