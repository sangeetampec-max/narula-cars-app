import { Router } from 'express';
import {
  deleteCarImage,
  getUploadedImage,
  uploadCarImages,
} from '../controllers/uploadController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';
import { privateNoCache } from '../middleware/securityMiddleware.js';
import { uploadImages } from '../middleware/uploadMiddleware.js';

const router = Router();

// Public cached read for MongoDB-stored car images
router.get('/file/:id', getUploadedImage);

// Protected owner/manager image upload & deletion
router.post(
  '/',
  privateNoCache,
  protect,
  authorizeRoles('owner', 'manager'),
  uploadImages.array('images', 10),
  uploadCarImages
);
router.delete(
  '/:publicId(*)',
  privateNoCache,
  protect,
  authorizeRoles('owner', 'manager'),
  deleteCarImage
);

export default router;
