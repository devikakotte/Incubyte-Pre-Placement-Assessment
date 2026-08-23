import cors from 'cors';
import express, { Application, NextFunction, Request, Response } from 'express';
import { env } from './config/env';
import authRoutes from './routes/authRoutes';
import vehicleRoutes from './routes/vehicleRoutes';
import purchaseRoutes from './routes/purchaseRoutes';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

export function createApp(): Application {
  const app = express();

  app.use(cors({ origin: env.corsOrigin, credentials: true }));
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.get('/health', (_req: Request, res: Response, _next: NextFunction) => {
    res.status(200).json({ success: true, message: 'CarDeal API is running' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/vehicles', vehicleRoutes);
  app.use('/api/purchases', purchaseRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
