import { Router } from 'express';
import * as purchaseController from '../controllers/purchaseController';
import { authenticate } from '../middleware/auth';

const router = Router();

// Any logged-in user can view orders — the controller/service layer
// scopes the result set to "own orders only" for customers and "all
// orders" for admins, rather than blocking the route outright.
router.get('/', authenticate, purchaseController.listOrders);

export default router;
