import { Response } from 'express';
import { AuthRequest } from '../middleware/middleware';
import {
  getRevenueTrend,
  getBookingsTrend,
  getTopServices,
  getTopProviders,
  getRecentAlerts,
} from '../services/analytics.services';

/**
 * Get revenue trend
 * GET /api/v1/analytics/revenue
 * @access Private (ADMIN only)
 */
export const getRevenue = async (req: AuthRequest, res: Response): Promise<void> => {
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

    const months = req.query.months ? parseInt(req.query.months as string) : 12;

    const revenueTrend = await getRevenueTrend(months);

    res.status(200).json({
      success: true,
      data: revenueTrend,
    });
  } catch (error: any) {
    console.error('Get revenue trend error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch revenue trend',
    });
  }
};

/**
 * Get bookings trend
 * GET /api/v1/analytics/bookings
 * @access Private (ADMIN only)
 */
export const getBookings = async (req: AuthRequest, res: Response): Promise<void> => {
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

    const months = req.query.months ? parseInt(req.query.months as string) : 6;

    const bookingsTrend = await getBookingsTrend(months);

    res.status(200).json({
      success: true,
      data: bookingsTrend,
    });
  } catch (error: any) {
    console.error('Get bookings trend error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch bookings trend',
    });
  }
};

/**
 * Get top services
 * GET /api/v1/analytics/top-services
 * @access Private (ADMIN only)
 */
export const getTopServicesAnalytics = async (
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

    const limit = req.query.limit ? parseInt(req.query.limit as string) : 5;

    const topServices = await getTopServices(limit);

    res.status(200).json({
      success: true,
      data: topServices,
    });
  } catch (error: any) {
    console.error('Get top services error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch top services',
    });
  }
};

/**
 * Get top providers
 * GET /api/v1/analytics/top-providers
 * @access Private (ADMIN only)
 */
export const getTopProvidersAnalytics = async (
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

    const limit = req.query.limit ? parseInt(req.query.limit as string) : 5;

    const topProviders = await getTopProviders(limit);

    res.status(200).json({
      success: true,
      data: topProviders,
    });
  } catch (error: any) {
    console.error('Get top providers error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch top providers',
    });
  }
};

/**
 * Get recent alerts
 * GET /api/v1/alerts/recent
 * @access Private (ADMIN only)
 */
export const getAlerts = async (req: AuthRequest, res: Response): Promise<void> => {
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

    const limit = req.query.limit ? parseInt(req.query.limit as string) : 5;

    const alerts = await getRecentAlerts(limit);

    res.status(200).json({
      success: true,
      data: alerts,
    });
  } catch (error: any) {
    console.error('Get alerts error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch alerts',
    });
  }
};

import {
  getRevenueAnalytics,
  getUserAnalytics,
  getBookingAnalytics,
  getQualityAnalytics,
  getTopPerformers,
} from '../services/analytics.admin.services';

const adminOnly = (req: AuthRequest, res: Response): boolean => {
  if (!req.user || req.user.role !== 'ADMIN') {
    res.status(403).json({ success: false, message: 'Access denied.' });
    return false;
  }
  return true;
};

export const getAdminRevenueAnalytics = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!adminOnly(req, res)) return;
    const months = req.query.period ? parseInt(req.query.period as string) : 12;
    const data = await getRevenueAnalytics(months);
    res.status(200).json({ success: true, data });
  } catch (e: any) {
    res.status(500).json({ success: false, message: e.message });
  }
};

export const getAdminUserAnalytics = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!adminOnly(req, res)) return;
    const months = req.query.period ? parseInt(req.query.period as string) : 12;
    const data = await getUserAnalytics(months);
    res.status(200).json({ success: true, data });
  } catch (e: any) {
    res.status(500).json({ success: false, message: e.message });
  }
};

export const getAdminBookingAnalytics = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!adminOnly(req, res)) return;
    const months = req.query.period ? parseInt(req.query.period as string) : 6;
    const data = await getBookingAnalytics(months);
    res.status(200).json({ success: true, data });
  } catch (e: any) {
    res.status(500).json({ success: false, message: e.message });
  }
};

export const getAdminQualityAnalytics = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!adminOnly(req, res)) return;
    const months = req.query.period ? parseInt(req.query.period as string) : 6;
    const data = await getQualityAnalytics(months);
    res.status(200).json({ success: true, data });
  } catch (e: any) {
    res.status(500).json({ success: false, message: e.message });
  }
};

export const getAdminTopPerformers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!adminOnly(req, res)) return;
    const data = await getTopPerformers();
    res.status(200).json({ success: true, data });
  } catch (e: any) {
    res.status(500).json({ success: false, message: e.message });
  }
};
