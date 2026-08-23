import { api } from './api';
import { ApiSuccess, Order, Purchase, Vehicle } from '../types';

export async function purchaseVehicleRequest(id: number): Promise<{ purchase: Purchase; vehicle: Vehicle }> {
  const res = await api.post<ApiSuccess<{ purchase: Purchase; vehicle: Vehicle }>>(`/vehicles/${id}/purchase`);
  return res.data.data;
}

export async function fetchPurchaseHistory(): Promise<Order[]> {
  const res = await api.get<ApiSuccess<{ orders: Order[] }>>('/purchases');
  return res.data.data.orders;
}
