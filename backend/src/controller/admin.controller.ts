import { Response } from 'express';
import { AuthRequest } from '../middleware/middleware';
import {
  getAllProviders,
  getProviderDetails,
  updateProviderStatus,
  getFlaggedProviders,
  resolveFlaggedProvider,
  getAllServices,
  approveService,
  rejectService,
  getAllBookings,
  getAllUsers,
  updateUserStatus,
  getSystemStats,
  getDisputesList,
  resolveDispute,
  getUserDetail,
  toggleUserStatus,
  softDeleteUser,
} from '../services/admin.services';
import { adminToggleServiceVisibility } from '../services/service.services';
import { z } from 'zod';

/**
 * Helper function to safely parse ID from params
 */
const parseIdParam = (param: string | string[] | undefined): number | null => {
  if (!param) return null;
  const idStr = (Array.isArray(param) ? param[0] : param) as string;
  const id = parseInt(idStr);
  return isNaN(id) ? null : id;
};

/**
 * Get all providers with filters
 * GET /api/v1/admin/providers
 * @access Private (ADMIN, SUB_ADMIN)
 */
export const getProviders = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || !['ADMIN', 'SUB_ADMIN'].includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: 'Access denied. Admin role required.',
      });
      return;
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = (req.query.search as string) || undefined;
    const skillLevel = (req.query.skillLevel as string) || undefined;
    const status = (req.query.status as string) || undefined;

    const result = await getAllProviders({ page, limit, search, skillLevel, status });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    console.error('Get providers error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch providers',
    });
  }
};

/**
 * Get provider details
 * GET /api/v1/admin/providers/:id
 * @access Private (ADMIN, SUB_ADMIN)
 */
export const getProvider = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || !['ADMIN', 'SUB_ADMIN'].includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: 'Access denied. Admin role required.',
      });
      return;
    }

    const providerIdParam = req.params.id;
    
    if (!providerIdParam) {
      res.status(400).json({
        success: false,
        message: 'Provider ID is required',
      });
      return;
    }

    const providerIdStr = (Array.isArray(providerIdParam) 
      ? providerIdParam[0] 
      : providerIdParam) as string;

    const providerId = parseInt(providerIdStr);

    if (isNaN(providerId)) {
      res.status(400).json({
        success: false,
        message: 'Invalid provider ID',
      });
      return;
    }

    const provider = await getProviderDetails(providerId);

    res.status(200).json({
      success: true,
      data: provider,
    });
  } catch (error: any) {
    console.error('Get provider error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to fetch provider',
    });
  }
};

/**
 * Update provider status (activate/deactivate)
 * PATCH /api/v1/admin/providers/:id/status
 * @access Private (ADMIN)
 */
export const updateProvider = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'ADMIN') {
      res.status(403).json({
        success: false,
        message: 'Access denied. Admin role required.',
      });
      return;
    }

    const providerIdParam = req.params.id;
    
    if (!providerIdParam) {
      res.status(400).json({
        success: false,
        message: 'Provider ID is required',
      });
      return;
    }

    const providerIdStr = (Array.isArray(providerIdParam) 
      ? providerIdParam[0] 
      : providerIdParam) as string;

    const providerId = parseInt(providerIdStr);
    const { isActive, reason } = req.body;

    if (isNaN(providerId)) {
      res.status(400).json({
        success: false,
        message: 'Invalid provider ID',
      });
      return;
    }

    const provider = await updateProviderStatus(providerId, isActive, reason);

    res.status(200).json({
      success: true,
      message: `Provider ${isActive ? 'activated' : 'deactivated'} successfully`,
      data: provider,
    });
  } catch (error: any) {
    console.error('Update provider error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to update provider',
    });
  }
};

/**
 * Get flagged providers
 * GET /api/v1/admin/providers/flagged
 * @access Private (ADMIN, SUB_ADMIN)
 */
export const getFlagged = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || !['ADMIN', 'SUB_ADMIN'].includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: 'Access denied. Admin role required.',
      });
      return;
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = req.query.status as string;

    const result = await getFlaggedProviders({ page, limit, status });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    console.error('Get flagged providers error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch flagged providers',
    });
  }
};

/**
 * Resolve flagged provider
 * POST /api/v1/admin/providers/:id/resolve
 * @access Private (ADMIN)
 */
export const resolveFlagged = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'ADMIN') {
      res.status(403).json({
        success: false,
        message: 'Access denied. Admin role required.',
      });
      return;
    }

    const providerId = parseIdParam(req.params.id);
    const { action, notes } = req.body;

    if (!providerId) {
      res.status(400).json({
        success: false,
        message: 'Invalid provider ID',
      });
      return;
    }

    const result = await resolveFlaggedProvider(providerId, action, notes, req.user.userId);

    res.status(200).json({
      success: true,
      message: 'Flagged provider resolved successfully',
      data: result,
    });
  } catch (error: any) {
    console.error('Resolve flagged provider error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to resolve flagged provider',
    });
  }
};

/**
 * Get all services with filters
 * GET /api/v1/admin/services
 * @access Private (ADMIN, SUB_ADMIN)
 */
export const getServices = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || !['ADMIN', 'SUB_ADMIN'].includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: 'Access denied. Admin role required.',
      });
      return;
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = req.query.search as string;
    const approvalStatus = req.query.approvalStatus as string;
    const categoryIdParam = req.query.categoryId;
    
    const filters: any = { page, limit, search, approvalStatus };
    
    if (categoryIdParam) {
      const categoryId = parseInt(categoryIdParam as string);
      if (!isNaN(categoryId)) {
        filters.categoryId = categoryId;
      }
    }

    const result = await getAllServices(filters);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    console.error('Get services error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch services',
    });
  }
};

/**
 * Approve service
 * POST /api/v1/admin/services/:id/approve
 * @access Private (ADMIN, SUB_ADMIN)
 */
export const approveServiceController = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || !['ADMIN', 'SUB_ADMIN'].includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: 'Access denied. Admin role required.',
      });
      return;
    }

    const serviceId = parseIdParam(req.params.id);

    if (!serviceId) {
      res.status(400).json({
        success: false,
        message: 'Invalid service ID',
      });
      return;
    }

    const service = await approveService(serviceId, req.user.userId);

    res.status(200).json({
      success: true,
      message: 'Service approved successfully',
      data: service,
    });
  } catch (error: any) {
    console.error('Approve service error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to approve service',
    });
  }
};

/**
 * Reject service
 * POST /api/v1/admin/services/:id/reject
 * @access Private (ADMIN, SUB_ADMIN)
 */
export const rejectServiceController = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || !['ADMIN', 'SUB_ADMIN'].includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: 'Access denied. Admin role required.',
      });
      return;
    }

    const serviceId = parseIdParam(req.params.id);
    const { reason } = req.body;

    if (!serviceId) {
      res.status(400).json({
        success: false,
        message: 'Invalid service ID',
      });
      return;
    }

    if (!reason) {
      res.status(400).json({
        success: false,
        message: 'Rejection reason is required',
      });
      return;
    }

    const service = await rejectService(serviceId, reason, req.user.userId);

    res.status(200).json({
      success: true,
      message: 'Service rejected successfully',
      data: service,
    });
  } catch (error: any) {
    console.error('Reject service error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to reject service',
    });
  }
};

/**
 * Get all bookings
 * GET /api/v1/admin/bookings
 * @access Private (ADMIN, SUB_ADMIN)
 */
export const getBookings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || !['ADMIN', 'SUB_ADMIN'].includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: 'Access denied. Admin role required.',
      });
      return;
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = (req.query.status as string) || undefined;
    const search = (req.query.search as string) || undefined;

    const result = await getAllBookings({ page, limit, status, search });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    console.error('Get bookings error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch bookings',
    });
  }
};

/**
 * Get all users
 * GET /api/v1/admin/users
 * @access Private (ADMIN)
 */
export const getUsers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'ADMIN') {
      res.status(403).json({
        success: false,
        message: 'Access denied. Admin role required.',
      });
      return;
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = (req.query.search as string) || undefined;
    const role = (req.query.role as string) || undefined;

    const result = await getAllUsers({ page, limit, search, role });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch users',
    });
  }
};

/**
 * Update user status
 * PATCH /api/v1/admin/users/:id/status
 * @access Private (ADMIN)
 */
export const updateUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'ADMIN') {
      res.status(403).json({
        success: false,
        message: 'Access denied. Admin role required.',
      });
      return;
    }

    const userId = parseIdParam(req.params.id);
    const { isActive, reason } = req.body;

    if (!userId) {
      res.status(400).json({
        success: false,
        message: 'Invalid user ID',
      });
      return;
    }

    const user = await updateUserStatus(userId, isActive, reason);

    res.status(200).json({
      success: true,
      message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
      data: user,
    });
  } catch (error: any) {
    console.error('Update user error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to update user',
    });
  }
};

/**
 * Get system statistics
 * GET /api/v1/admin/stats
 * @access Private (ADMIN)
 */
export const getStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'ADMIN') {
      res.status(403).json({
        success: false,
        message: 'Access denied. Admin role required.',
      });
      return;
    }

    const stats = await getSystemStats();

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error: any) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch statistics',
    });
  }
};

/**
 * Get disputes list
 * GET /api/v1/admin/disputes
 * @access Private (ADMIN, SUB_ADMIN)
 */
export const getDisputes = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || !['ADMIN', 'SUB_ADMIN'].includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: 'Access denied. Admin role required.',
      });
      return;
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = req.query.status as string;

    const result = await getDisputesList({ page, limit, status });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    console.error('Get disputes error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch disputes',
    });
  }
};

/**
 * Resolve dispute
 * POST /api/v1/admin/disputes/:id/resolve
 * @access Private (ADMIN, SUB_ADMIN)
 */
export const resolveDisputeController = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || !['ADMIN', 'SUB_ADMIN'].includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: 'Access denied. Admin or Sub-Admin role required.',
      });
      return;
    }

    const disputeIdParam = req.params.id;
    
    if (!disputeIdParam) {
      res.status(400).json({
        success: false,
        message: 'Dispute ID is required',
      });
      return;
    }

    const disputeIdStr = Array.isArray(disputeIdParam) 
      ? disputeIdParam[0] 
      : disputeIdParam;

    const disputeId = parseInt(disputeIdStr!);
    const { resolution, action } = req.body;

    if (isNaN(disputeId)) {
      res.status(400).json({
        success: false,
        message: 'Invalid dispute ID',
      });
      return;
    }

    if (!resolution) {
      res.status(400).json({
        success: false,
        message: 'Resolution is required',
      });
      return;
    }

    const dispute = await resolveDispute(disputeId, resolution, action, req.user.userId);

    res.status(200).json({
      success: true,
      message: 'Dispute resolved successfully',
      data: dispute,
    });
  } catch (error: any) {
    console.error('Resolve dispute error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to resolve dispute',
    });
  }
};

/**
 * Toggle service visibility (active/inactive)
 * PATCH /api/v1/admin/services/:id/toggle-visibility
 * @access Private (ADMIN, SUB_ADMIN)
 */
export const toggleServiceVisibilityController = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || !['ADMIN', 'SUB_ADMIN'].includes(req.user.role)) {
      res.status(403).json({ success: false, message: 'Access denied. Admin role required.' });
      return;
    }

    const serviceId = parseIdParam(req.params.id);
    if (!serviceId) {
      res.status(400).json({ success: false, message: 'Invalid service ID' });
      return;
    }

    const service = await adminToggleServiceVisibility(serviceId);

    res.status(200).json({
      success: true,
      message: `Service is now ${service.isActive ? 'visible' : 'hidden'}`,
      data: service,
    });
  } catch (error: any) {
    console.error('Toggle service visibility error:', error);
    res.status(400).json({ success: false, message: error.message || 'Failed to toggle service visibility' });
  }
};

/**
 * Refund a booking
 * POST /api/v1/admin/bookings/:id/refund
 * @access Private (ADMIN)
 */
export const refundBookingController = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'ADMIN') {
      res.status(403).json({ success: false, message: 'Access denied. Admin role required.' });
      return;
    }

    const bookingId = parseIdParam(req.params.id);
    if (!bookingId) {
      res.status(400).json({ success: false, message: 'Invalid booking ID' });
      return;
    }

    const { refundAmount, reason } = req.body;
    if (!refundAmount || !reason) {
      res.status(400).json({ success: false, message: 'refundAmount and reason are required' });
      return;
    }

    const { PaymentService } = await import('../services/payment.services');
    const result = await PaymentService.processRefund(bookingId, refundAmount, reason, req.user.userId);

    res.status(200).json({ success: true, message: 'Refund processed successfully', data: result });
  } catch (error: any) {
    console.error('Refund booking error:', error);
    res.status(400).json({ success: false, message: error.message || 'Failed to process refund' });
  }
};

/**
 * Flag a booking as disputed
 * PATCH /api/v1/admin/bookings/:id/flag-dispute
 * @access Private (ADMIN)
 */
export const flagDisputeController = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'ADMIN') {
      res.status(403).json({ success: false, message: 'Access denied. Admin role required.' });
      return;
    }

    const bookingId = parseIdParam(req.params.id);
    if (!bookingId) {
      res.status(400).json({ success: false, message: 'Invalid booking ID' });
      return;
    }

    const { reason } = req.body;

    const prisma = (await import('../config/prisma')).default;

    // Update booking status to DISPUTED
    const booking = await prisma.booking.update({
      where: { id: bookingId },
      data: { status: 'DISPUTED' },
    });

    // Create or update dispute record
    await prisma.dispute.upsert({
      where: { bookingId },
      create: {
        bookingId,
        raisedBy: req.user.userId,
        reason: reason || 'Flagged by admin',
        status: 'OPEN',
      },
      update: {
        status: 'OPEN',
        reason: reason || 'Flagged by admin',
      },
    });

    res.status(200).json({ success: true, message: 'Booking flagged as disputed', data: booking });
  } catch (error: any) {
    console.error('Flag dispute error:', error);
    res.status(400).json({ success: false, message: error.message || 'Failed to flag dispute' });
  }
};

/**
 * GET /api/v1/admin/users/:id/detail
 */
export const getUserDetailController = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'ADMIN') {
      res.status(403).json({ success: false, message: 'Access denied.' });
      return;
    }
    const userId = parseIdParam(req.params.id);
    if (!userId) { res.status(400).json({ success: false, message: 'Invalid user ID' }); return; }
    const data = await getUserDetail(userId);
    res.status(200).json({ success: true, data });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message || 'Failed to fetch user detail' });
  }
};

/**
 * PATCH /api/v1/admin/users/:id/toggle
 */
export const toggleUserController = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'ADMIN') {
      res.status(403).json({ success: false, message: 'Access denied.' });
      return;
    }
    const userId = parseIdParam(req.params.id);
    if (!userId) { res.status(400).json({ success: false, message: 'Invalid user ID' }); return; }
    const user = await toggleUserStatus(userId);
    res.status(200).json({ success: true, message: `User ${user.isActive ? 'activated' : 'deactivated'}`, data: user });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message || 'Failed to toggle user' });
  }
};

/**
 * DELETE /api/v1/admin/users/:id  (soft delete — sets isActive = false)
 */
export const deleteUserController = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'ADMIN') {
      res.status(403).json({ success: false, message: 'Access denied.' });
      return;
    }
    const userId = parseIdParam(req.params.id);
    if (!userId) { res.status(400).json({ success: false, message: 'Invalid user ID' }); return; }
    await softDeleteUser(userId);
    res.status(200).json({ success: true, message: 'User account deactivated' });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message || 'Failed to delete user' });
  }
};
// ============================================
// COMMISSION MANAGEMENT
// ============================================

export const getCommissionUI = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { getCommissionRates, getCommissionHistory } = await import('../services/admin.services');
    
    const [rates, history] = await Promise.all([
      getCommissionRates(),
      getCommissionHistory()
    ]);

    // Return HTML interface
    const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Commission Management - Urban Rozgar Admin</title>
        <style>
            * {
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }
            
            body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                background-color: #f5f5f5;
                padding: 20px;
                line-height: 1.6;
            }
            
            .container {
                max-width: 1200px;
                margin: 0 auto;
                background: white;
                border-radius: 8px;
                box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                overflow: hidden;
            }
            
            .header {
                background: #2563eb;
                color: white;
                padding: 20px;
                text-align: center;
            }
            
            .warning-banner {
                background: #fef3c7;
                border: 1px solid #f59e0b;
                color: #92400e;
                padding: 15px;
                margin: 20px;
                border-radius: 6px;
                display: flex;
                align-items: center;
                gap: 10px;
            }
            
            .warning-icon {
                font-size: 20px;
            }
            
            .content {
                padding: 20px;
            }
            
            .section {
                margin-bottom: 30px;
            }
            
            .section-title {
                font-size: 18px;
                font-weight: 600;
                margin-bottom: 15px;
                color: #374151;
                border-bottom: 2px solid #e5e7eb;
                padding-bottom: 8px;
            }
            
            .commission-form {
                background: #f9fafb;
                border-radius: 6px;
                padding: 20px;
            }
            
            .form-row {
                display: grid;
                grid-template-columns: 150px 1fr 120px;
                gap: 15px;
                align-items: center;
                padding: 12px 0;
                border-bottom: 1px solid #e5e7eb;
            }
            
            .form-row:last-child {
                border-bottom: none;
            }
            
            .skill-level {
                font-weight: 600;
                color: #374151;
            }
            
            .skill-level.bronze { color: #cd7f32; }
            .skill-level.silver { color: #c0c0c0; }
            .skill-level.gold { color: #ffd700; }
            .skill-level.platinum { color: #e5e4e2; }
            .skill-level.diamond { color: #b9f2ff; }
            
            .rate-input {
                padding: 8px 12px;
                border: 1px solid #d1d5db;
                border-radius: 4px;
                font-size: 14px;
                width: 100%;
            }
            
            .rate-input:focus {
                outline: none;
                border-color: #2563eb;
                box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
            }
            
            .current-rate {
                font-size: 14px;
                color: #6b7280;
                text-align: right;
            }
            
            .save-button {
                background: #2563eb;
                color: white;
                border: none;
                padding: 12px 24px;
                border-radius: 6px;
                font-size: 16px;
                font-weight: 600;
                cursor: pointer;
                margin-top: 20px;
                transition: background-color 0.2s;
            }
            
            .save-button:hover {
                background: #1d4ed8;
            }
            
            .save-button:disabled {
                background: #9ca3af;
                cursor: not-allowed;
            }
            
            .history-table {
                width: 100%;
                border-collapse: collapse;
                margin-top: 10px;
            }
            
            .history-table th,
            .history-table td {
                padding: 12px;
                text-align: left;
                border-bottom: 1px solid #e5e7eb;
            }
            
            .history-table th {
                background: #f9fafb;
                font-weight: 600;
                color: #374151;
            }
            
            .rate-change {
                font-family: monospace;
                font-size: 14px;
            }
            
            .rate-change.increase {
                color: #dc2626;
            }
            
            .rate-change.decrease {
                color: #16a34a;
            }
            
            .message {
                padding: 15px;
                border-radius: 6px;
                margin: 20px 0;
                display: none;
            }
            
            .message.success {
                background: #dcfce7;
                border: 1px solid #16a34a;
                color: #166534;
            }
            
            .message.error {
                background: #fef2f2;
                border: 1px solid #dc2626;
                color: #991b1b;
            }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>Commission Rate Management</h1>
                <p>Manage commission rates for different skill levels</p>
            </div>
            
            <div class="warning-banner">
                <span class="warning-icon">⚠️</span>
                <span>Changing rates will apply to all future bookings. Existing bookings are not affected.</span>
            </div>
            
            <div class="content">
                <div id="message" class="message"></div>
                
                <div class="section">
                    <h2 class="section-title">Commission Rates</h2>
                    <form id="commissionForm" class="commission-form">
                        ${rates.map(rate => `
                            <div class="form-row">
                                <div class="skill-level ${rate.skillLevel.toLowerCase()}">${rate.skillLevel}</div>
                                <div>
                                    <input 
                                        type="number" 
                                        class="rate-input" 
                                        name="${rate.skillLevel}" 
                                        value="${rate.commissionRate}" 
                                        min="0" 
                                        max="100" 
                                        step="0.1"
                                        placeholder="Enter rate %"
                                    />
                                </div>
                                <div class="current-rate">Current: ${rate.commissionRate}%</div>
                            </div>
                        `).join('')}
                        
                        <button type="submit" class="save-button" id="saveButton">
                            Save All Changes
                        </button>
                    </form>
                </div>
                
                <div class="section">
                    <h2 class="section-title">Recent Changes</h2>
                    <table class="history-table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Skill Level</th>
                                <th>Rate Change</th>
                                <th>Changed By</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${history.map(record => `
                                <tr>
                                    <td>${new Date(record.updatedAt).toLocaleDateString()}</td>
                                    <td class="skill-level ${record.skillLevel.toLowerCase()}">${record.skillLevel}</td>
                                    <td class="rate-change ${record.oldRate > record.currentRate ? 'decrease' : 'increase'}">
                                        ${record.oldRate}% → ${record.currentRate}%
                                    </td>
                                    <td>${record.changedBy}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
        
        <script>
            document.getElementById('commissionForm').addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const saveButton = document.getElementById('saveButton');
                const messageDiv = document.getElementById('message');
                
                saveButton.disabled = true;
                saveButton.textContent = 'Saving...';
                
                const formData = new FormData(e.target);
                const rates = [];
                
                for (const [skillLevel, rate] of formData.entries()) {
                    rates.push({
                        skillLevel,
                        commissionRate: parseFloat(rate)
                    });
                }
                
                try {
                    const response = await fetch('/admin/commission/update', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({ rates })
                    });
                    
                    const result = await response.json();
                    
                    if (response.ok) {
                        messageDiv.className = 'message success';
                        messageDiv.textContent = result.message;
                        messageDiv.style.display = 'block';
                        
                        // Refresh page after 2 seconds to show updated data
                        setTimeout(() => {
                            window.location.reload();
                        }, 2000);
                    } else {
                        throw new Error(result.message || 'Failed to update rates');
                    }
                } catch (error) {
                    messageDiv.className = 'message error';
                    messageDiv.textContent = 'Error: ' + error.message;
                    messageDiv.style.display = 'block';
                } finally {
                    saveButton.disabled = false;
                    saveButton.textContent = 'Save All Changes';
                }
            });
        </script>
    </body>
    </html>
    `;

    res.setHeader('Content-Type', 'text/html');
    res.send(html);
  } catch (error) {
    console.error('Error loading commission UI:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to load commission management interface'
    });
  }
};

export const updateCommissionRates = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { rates } = req.body;
    const adminId = req.user?.userId;

    if (!rates || !Array.isArray(rates)) {
      res.status(400).json({
        success: false,
        message: 'Invalid rates data provided'
      });
      return;
    }

    // Validate rates
    for (const rate of rates) {
      if (!rate.skillLevel || typeof rate.commissionRate !== 'number') {
        res.status(400).json({
          success: false,
          message: 'Invalid rate format'
        });
        return;
      }

      if (rate.commissionRate < 0 || rate.commissionRate > 100) {
        res.status(400).json({
          success: false,
          message: 'Commission rate must be between 0 and 100'
        });
        return;
      }
    }

    const { updateCommissionRates: updateRates } = await import('../services/admin.services');
    const result = await updateRates(rates, adminId!);

    res.json(result);
  } catch (error) {
    console.error('Error updating commission rates:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update commission rates'
    });
  }
};


export const getCommissionRates = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { getCommissionRates: getRates } = await import('../services/admin.services');
    const rates = await getRates();
    
    res.json({
      success: true,
      data: rates
    });
  } catch (error) {
    console.error('Error fetching commission rates:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch commission rates'
    });
  }
};

export const getCommissionHistory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { getCommissionHistory: getHistory } = await import('../services/admin.services');
    const history = await getHistory();
    
    res.json({
      success: true,
      data: history
    });
  } catch (error) {
    console.error('Error fetching commission history:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch commission history'
    });
  }
};