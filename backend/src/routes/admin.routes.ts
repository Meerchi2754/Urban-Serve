import { Router } from 'express';
import { protect } from '../middleware/middleware';
import {
  getProviders,
  getProvider,
  updateProvider,
  getFlagged,
  resolveFlagged,
  getServices,
  approveServiceController,
  rejectServiceController,
  toggleServiceVisibilityController,
  getBookings,
  refundBookingController,
  flagDisputeController,
  getUsers,
  updateUser,
  getStats,
  getDisputes,
  resolveDisputeController,
  getUserDetailController,
  toggleUserController,
  deleteUserController,
  getCommissionUI,
  updateCommissionRates,
  getCommissionRates,
  getCommissionHistory,
} from '../controller/admin.controller';

const router = Router();

/**
 * Admin Routes
 * All routes require authentication and admin/sub-admin role
 */

// Provider Management
router.get('/providers', protect, getProviders);
router.get('/providers/flagged', protect, getFlagged);
router.get('/providers/:id', protect, getProvider);
router.patch('/providers/:id/status', protect, updateProvider);
router.post('/providers/:id/resolve', protect, resolveFlagged);

// Service Management
router.get('/services', protect, getServices);
router.post('/services/:id/approve', protect, approveServiceController);
router.post('/services/:id/reject', protect, rejectServiceController);
router.patch('/services/:id/toggle-visibility', protect, toggleServiceVisibilityController);

// Booking Management
router.get('/bookings', protect, getBookings);
router.post('/bookings/:id/refund', protect, refundBookingController);
router.patch('/bookings/:id/flag-dispute', protect, flagDisputeController);

// User Management
router.get('/users', protect, getUsers);
router.get('/users/:id/detail', protect, getUserDetailController);
router.patch('/users/:id/toggle', protect, toggleUserController);
router.patch('/users/:id/status', protect, updateUser);
router.delete('/users/:id', protect, deleteUserController);

// System Statistics
router.get('/stats', protect, getStats);

// Dispute Management
router.get('/disputes', protect, getDisputes);
router.post('/disputes/:id/resolve', protect, resolveDisputeController);

// Commission Management
router.get('/commissionUI', protect, getCommissionUI);
router.get('/commission/rates', protect, getCommissionRates);
router.get('/commission/history', protect, getCommissionHistory);
router.post('/commission/update', protect, updateCommissionRates);

export default router;
