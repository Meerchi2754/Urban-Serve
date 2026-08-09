import { Router } from 'express';
import { protect } from '../middleware/middleware';
import {
  getRevenue,
  getBookings,
  getTopServicesAnalytics,
  getTopProvidersAnalytics,
  getAlerts,
  getAdminRevenueAnalytics,
  getAdminUserAnalytics,
  getAdminBookingAnalytics,
  getAdminQualityAnalytics,
  getAdminTopPerformers,
} from '../controller/analytics.controller';

const router = Router();

// Revenue and bookings trends
router.get('/revenue', protect, getRevenue);
router.get('/bookings', protect, getBookings);

// Top performers
router.get('/top-services', protect, getTopServicesAnalytics);
router.get('/top-providers', protect, getTopProvidersAnalytics);

// Alerts
router.get('/alerts/recent', protect, getAlerts);

// Admin analytics dashboard
router.get('/admin/revenue', protect, getAdminRevenueAnalytics);
router.get('/admin/users', protect, getAdminUserAnalytics);
router.get('/admin/bookings', protect, getAdminBookingAnalytics);
router.get('/admin/quality', protect, getAdminQualityAnalytics);
router.get('/admin/top-performers', protect, getAdminTopPerformers);

export default router;
