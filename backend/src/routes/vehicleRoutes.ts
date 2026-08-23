import { Router } from 'express';
import * as vehicleController from '../controllers/vehicleController';
import * as purchaseController from '../controllers/purchaseController';
import { authenticate } from '../middleware/auth';
import { requireAdmin } from '../middleware/adminOnly';
import { validate } from '../middleware/validate';
import {
  createVehicleSchema,
  restockSchema,
  searchVehiclesSchema,
  updateVehicleSchema
} from '../validators/vehicleValidators';

const router = Router();

// Every vehicle route requires a logged-in user.
router.use(authenticate);

// IMPORTANT: /search must be registered before the /:id route, otherwise
// Express would try to parse "search" as a numeric vehicle id.
router.get('/search', validate(searchVehiclesSchema, 'query'), vehicleController.search);

router.get('/', vehicleController.list);
router.post('/', requireAdmin, validate(createVehicleSchema), vehicleController.create);

router.get('/:id', vehicleController.getOne);
router.put('/:id', requireAdmin, validate(updateVehicleSchema), vehicleController.update);
router.delete('/:id', requireAdmin, vehicleController.remove);

router.post('/:id/purchase', purchaseController.purchase);
router.post(
  '/:id/restock',
  requireAdmin,
  validate(restockSchema),
  purchaseController.restock
);

export default router;
