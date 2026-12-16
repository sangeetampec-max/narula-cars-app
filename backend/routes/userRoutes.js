import { Router } from 'express';
import {
  createUser,
  deleteUser,
  getAssignableEmployees,
  getUsers,
  updateUser,
} from '../controllers/userController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.get('/assignable', authorizeRoles('owner', 'manager'), getAssignableEmployees);
router.get('/', authorizeRoles('owner'), getUsers);
router.post('/', authorizeRoles('owner'), createUser);
router.put('/:id', authorizeRoles('owner'), updateUser);
router.delete('/:id', authorizeRoles('owner'), deleteUser);

export default router;
