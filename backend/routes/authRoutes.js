import { Router } from 'express';
import {
  getActiveOwnerSessions,
  getGoogleConfig,
  getMe,
  googleLogin,
  login,
  logout,
  revokeOwnerSession,
} from '../controllers/authController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';
import { loginLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.get('/google/config', getGoogleConfig);
router.post('/google', loginLimiter, googleLogin);
router.post('/login', loginLimiter, login);
router.get('/me', protect, getMe);
router.post('/logout', protect, logout);
router.get('/sessions', protect, authorizeRoles('owner'), getActiveOwnerSessions);
router.delete('/sessions/:id', protect, authorizeRoles('owner'), revokeOwnerSession);

export default router;
