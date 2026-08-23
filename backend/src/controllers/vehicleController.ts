import { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/AppError';
import {
  createVehicle,
  deleteVehicle,
  getAllVehicles,
  getVehicleById,
  searchVehicles,
  updateVehicle
} from '../services/vehicleService';
import {
  CreateVehicleInput,
  SearchVehiclesInput,
  UpdateVehicleInput
} from '../validators/vehicleValidators';

function parseId(rawId: string): number {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw AppError.badRequest('Vehicle id must be a positive integer');
  }
  return id;
}

export async function create(
  req: Request<unknown, unknown, CreateVehicleInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const vehicle = await createVehicle(req.body);
    res.status(201).json({ success: true, message: 'Vehicle created', data: { vehicle } });
  } catch (err) {
    next(err);
  }
}

export async function list(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const vehicles = await getAllVehicles();
    res.status(200).json({ success: true, data: { vehicles } });
  } catch (err) {
    next(err);
  }
}

export async function search(
  req: Request<unknown, unknown, unknown, SearchVehiclesInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const vehicles = await searchVehicles(req.query);
    res.status(200).json({ success: true, data: { vehicles } });
  } catch (err) {
    next(err);
  }
}

export async function getOne(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = parseId(req.params.id);
    const vehicle = await getVehicleById(id);
    res.status(200).json({ success: true, data: { vehicle } });
  } catch (err) {
    next(err);
  }
}

export async function update(
  req: Request<{ id: string }, unknown, UpdateVehicleInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = parseId(req.params.id);
    const vehicle = await updateVehicle(id, req.body);
    res.status(200).json({ success: true, message: 'Vehicle updated', data: { vehicle } });
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = parseId(req.params.id);
    await deleteVehicle(id);
    res.status(200).json({ success: true, message: 'Vehicle deleted' });
  } catch (err) {
    next(err);
  }
}
