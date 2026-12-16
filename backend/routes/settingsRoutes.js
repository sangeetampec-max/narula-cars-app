import { Router } from 'express';
import { getSettings, updateSettings } from '../controllers/settingsController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';
import { publicCacheIfUnauthenticated } from '../middleware/securityMiddleware.js';

const router = Router();

router.get('/', publicCacheIfUnauthenticated(60), getSettings);
router.put('/', protect, authorizeRoles('owner'), updateSettings);

export default router;
