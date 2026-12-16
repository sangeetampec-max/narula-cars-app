import { Router } from 'express';
import { getDashboardStats } from '../controllers/dashboardController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/stats', protect, authorizeRoles('owner', 'manager', 'staff'), getDashboardStats);

export default router;
