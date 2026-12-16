import { Router } from 'express';
import {
  createEnquiry,
  deleteEnquiry,
  getEnquiries,
  getEnquiryById,
  updateEnquiry,
} from '../controllers/enquiryController.js';
import { authorizeRoles, optionalAuth, protect } from '../middleware/authMiddleware.js';
import { enquiryLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.post('/', enquiryLimiter, optionalAuth, createEnquiry);
router.get('/', protect, authorizeRoles('owner', 'manager', 'staff'), getEnquiries);
router.get('/:id', protect, authorizeRoles('owner', 'manager', 'staff'), getEnquiryById);
router.put('/:id', protect, authorizeRoles('owner', 'manager', 'staff'), updateEnquiry);
router.delete('/:id', protect, authorizeRoles('owner', 'manager'), deleteEnquiry);

export default router;
