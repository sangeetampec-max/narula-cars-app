import { Router } from 'express';
import {
  createCar,
  deleteCar,
  getCarById,
  getCars,
  updateCar,
} from '../controllers/carController.js';
import { authorizeRoles, optionalAuth, protect } from '../middleware/authMiddleware.js';
import { publicCacheIfUnauthenticated } from '../middleware/securityMiddleware.js';

const router = Router();

router.get('/', publicCacheIfUnauthenticated(30), optionalAuth, getCars);
router.get('/:id', publicCacheIfUnauthenticated(60), optionalAuth, getCarById);
router.post('/', protect, authorizeRoles('owner', 'manager'), createCar);
router.put('/:id', protect, authorizeRoles('owner', 'manager'), updateCar);
router.delete('/:id', protect, authorizeRoles('owner'), deleteCar);

export default router;
