import { Router } from 'express';
import {
  register,
  login,
  logout,
  getMe,
  updateProfile,
  changeUserPassword,
  forgotPassword,
  refreshToken,
} from '../controller/auth.controller';
import { protect } from '../middleware/middleware';
import { validate } from '../utils/validation.util';
import { registerSchema, loginSchema } from '../utils/validation.util';

const router = Router();

// Public routes - temporarily without validation to test
router.post('/register', register);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/refresh', refreshToken);

// Protected routes (require authentication)
router.post('/logout', protect, logout);
router.get('/me', protect, getMe);
router.patch('/profile', protect, updateProfile);
router.post('/change-password', protect, changeUserPassword);

export default router;
