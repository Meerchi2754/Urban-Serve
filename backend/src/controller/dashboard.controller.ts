import { Response } from 'express';
import { AuthRequest } from '../middleware/middleware';
import {
  getConsumerDashboardData,
  getProviderDashboardData,
  getSubAdminDashboardData,
  getAdminDashboardData,
} from '../services/dashboard.services';

/**
 * Get Consumer Dashboard Data
 * GET /api/v1/dashboard/consumer
 * @access Private (CONSUMER only)
 */
export const getConsumerDashboard = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Not authenticated',
      });
      return;
    }

    if (req.user.role !== 'CONSUMER') {
      res.status(403).json({
        success: false,
        message: 'Access denied. Consumer role required.',
      });
      return;
    }

    const dashboardData = await getConsumerDashboardData(req.user.userId);

    res.status(200).json({
      success: true,
      data: dashboardData,
    });
  } catch (error: any) {
    console.error('Consumer dashboard error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch consumer dashboard data',
    });
  }
};

/**
 * Get Provider Dashboard Data
 * GET /api/v1/dashboard/provider
 * @access Private (PROVIDER only)
 */
export const getProviderDashboard = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Not authenticated',
      });
      return;
    }

    if (req.user.role !== 'PROVIDER') {
      res.status(403).json({
        success: false,
        message: 'Access denied. Provider role required.',
      });
      return;
    }

    const dashboardData = await getProviderDashboardData(req.user.userId);

    res.status(200).json({
      success: true,
      data: dashboardData,
    });
  } catch (error: any) {
    console.error('Provider dashboard error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch provider dashboard data',
    });
  }
};

/**
 * Get Sub-Admin Dashboard Data
 * GET /api/v1/dashboard/subadmin
 * @access Private (SUB_ADMIN only)
 */
export const getSubAdminDashboard = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Not authenticated',
      });
      return;
    }

    if (req.user.role !== 'SUB_ADMIN') {
      res.status(403).json({
        success: false,
        message: 'Access denied. Sub-Admin role required.',
      });
      return;
    }

    const dashboardData = await getSubAdminDashboardData();

    res.status(200).json({
      success: true,
      data: dashboardData,
    });
  } catch (error: any) {
    console.error('Sub-Admin dashboard error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch sub-admin dashboard data',
    });
  }
};

/**
 * Get Admin Dashboard Data
 * GET /api/v1/dashboard/admin
 * @access Private (ADMIN only)
 */
export const getAdminDashboard = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Not authenticated',
      });
      return;
    }

    if (req.user.role !== 'ADMIN') {
      res.status(403).json({
        success: false,
        message: 'Access denied. Admin role required.',
      });
      return;
    }

    const dashboardData = await getAdminDashboardData();

    res.status(200).json({
      success: true,
      data: dashboardData,
    });
  } catch (error: any) {
    console.error('Admin dashboard error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch admin dashboard data',
    });
  }
};
