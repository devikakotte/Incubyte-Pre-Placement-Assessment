import { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/AppError';
import { getOrders, purchaseVehicle, restockVehicle } from '../services/purchaseService';
import { RestockInput } from '../validators/vehicleValidators';

function parseId(rawId: string): number {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw AppError.badRequest('Vehicle id must be a positive integer');
  }
  return id;
}

export async function purchase(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const vehicleId = parseId(req.params.id);
    const userId = req.user!.userId;

    const { purchase: createdPurchase, vehicle } = await purchaseVehicle(userId, vehicleId);

    res.status(201).json({
      success: true,
      message: 'Purchase successful',
      data: { purchase: createdPurchase, vehicle }
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/purchases — order history. Admins see every order (with the
// purchasing customer attached); customers see only their own orders.
export async function listOrders(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { userId, role } = req.user!;
    const orders = await getOrders(userId, role);

    res.status(200).json({ success: true, data: { orders } });
  } catch (err) {
    next(err);
  }
}

export async function restock(
  req: Request<{ id: string }, unknown, RestockInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const vehicleId = parseId(req.params.id);
    const vehicle = await restockVehicle(vehicleId, req.body.quantity);

    res.status(200).json({
      success: true,
      message: 'Vehicle restocked successfully',
      data: { vehicle }
    });
  } catch (err) {
    next(err);
  }
}
