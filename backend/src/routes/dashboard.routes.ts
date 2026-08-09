import { Router } from 'express';
import { protect } from '../middleware/middleware';
import {
  getConsumerDashboard,
  getProviderDashboard,
  getSubAdminDashboard,
  getAdminDashboard,
} from '../controller/dashboard.controller';

const router = Router();

/**
 * Dashboard Routes
 * All routes require authentication
 * Role-specific access is enforced in controllers
 */

// Consumer Dashboard
router.get('/consumer', protect, getConsumerDashboard);

// Provider Dashboard
router.get('/provider', protect, getProviderDashboard);

// Sub-Admin Dashboard
router.get('/subadmin', protect, getSubAdminDashboard);

// Admin Dashboard
router.get('/admin', protect, getAdminDashboard);

export default router;
