import { Response } from 'express';
import { AuthRequest } from '../middleware/middleware';
import {
  getEarningsSummary,
  getEarningsBreakdown,
  getMonthlyEarnings,
  requestWithdrawal,
  getWithdrawalHistory,
  updateBankAccount,
} from '../services/earnings.services';
import prisma from '../config/prisma';
import { z } from 'zod';

// Validation schemas
const withdrawalSchema = z.object({
  amount: z.number().positive().min(500, 'Minimum withdrawal amount is ₹500'),
});

const bankAccountSchema = z.object({
  bankAccountNumber: z.string().min(9).max(18),
  bankIfscCode: z.string().length(11),
  bankAccountHolderName: z.string().min(3),
  bankName: z.string().min(3),
});

/**
 * Get earnings summary
 * GET /api/v1/earnings/summary
 * @access Private (PROVIDER only)
 */
export const getSummary = async (req: AuthRequest, res: Response): Promise<void> => {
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

    // Get provider ID
    const provider = await prisma.provider.findUnique({
      where: { userId: req.user.userId },
    });

    if (!provider) {
      res.status(404).json({
        success: false,
        message: 'Provider profile not found',
      });
      return;
    }

    const summary = await getEarningsSummary(provider.id);

    res.status(200).json({
      success: true,
      data: summary,
    });
  } catch (error: any) {
    console.error('Get earnings summary error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch earnings summary',
    });
  }
};

/**
 * Get earnings breakdown
 * GET /api/v1/earnings/breakdown
 * @access Private (PROVIDER only)
 */
export const getBreakdown = async (req: AuthRequest, res: Response): Promise<void> => {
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

    // Get provider ID
    const provider = await prisma.provider.findUnique({
      where: { userId: req.user.userId },
    });

    if (!provider) {
      res.status(404).json({
        success: false,
        message: 'Provider profile not found',
      });
      return;
    }

    const page = req.query.page ? parseInt(req.query.page as string) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;

    const breakdown = await getEarningsBreakdown(provider.id, page, limit);

    res.status(200).json({
      success: true,
      data: breakdown,
    });
  } catch (error: any) {
    console.error('Get earnings breakdown error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch earnings breakdown',
    });
  }
};

/**
 * Get monthly earnings chart data
 * GET /api/v1/earnings/monthly
 * @access Private (PROVIDER only)
 */
export const getMonthly = async (req: AuthRequest, res: Response): Promise<void> => {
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

    // Get provider ID
    const provider = await prisma.provider.findUnique({
      where: { userId: req.user.userId },
    });

    if (!provider) {
      res.status(404).json({
        success: false,
        message: 'Provider profile not found',
      });
      return;
    }

    const monthlyData = await getMonthlyEarnings(provider.id);

    res.status(200).json({
      success: true,
      data: monthlyData,
    });
  } catch (error: any) {
    console.error('Get monthly earnings error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch monthly earnings',
    });
  }
};

/**
 * Request withdrawal
 * POST /api/v1/earnings/withdraw
 * @access Private (PROVIDER only)
 */
export const withdraw = async (req: AuthRequest, res: Response): Promise<void> => {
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

    // Validate request body
    const validatedData = withdrawalSchema.parse(req.body);

    // Get provider ID
    const provider = await prisma.provider.findUnique({
      where: { userId: req.user.userId },
    });

    if (!provider) {
      res.status(404).json({
        success: false,
        message: 'Provider profile not found',
      });
      return;
    }

    const withdrawal = await requestWithdrawal(provider.id, validatedData.amount);

    res.status(201).json({
      success: true,
      message: 'Withdrawal request submitted successfully',
      data: withdrawal,
    });
  } catch (error: any) {
    console.error('Withdrawal request error:', error);

    if (error instanceof z.ZodError) {
      res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: error.errors,
      });
      return;
    }

    res.status(400).json({
      success: false,
      message: error.message || 'Failed to process withdrawal request',
    });
  }
};

/**
 * Get withdrawal history
 * GET /api/v1/earnings/withdrawals
 * @access Private (PROVIDER only)
 */
export const getWithdrawals = async (req: AuthRequest, res: Response): Promise<void> => {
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

    // Get provider ID
    const provider = await prisma.provider.findUnique({
      where: { userId: req.user.userId },
    });

    if (!provider) {
      res.status(404).json({
        success: false,
        message: 'Provider profile not found',
      });
      return;
    }

    const page = req.query.page ? parseInt(req.query.page as string) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;

    const history = await getWithdrawalHistory(provider.id, page, limit);

    res.status(200).json({
      success: true,
      data: history,
    });
  } catch (error: any) {
    console.error('Get withdrawal history error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch withdrawal history',
    });
  }
};

/**
 * Update bank account
 * PATCH /api/v1/earnings/bank-account
 * @access Private (PROVIDER only)
 */
export const updateBank = async (req: AuthRequest, res: Response): Promise<void> => {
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

    // Validate request body
    const validatedData = bankAccountSchema.parse(req.body);

    // Get provider ID
    const provider = await prisma.provider.findUnique({
      where: { userId: req.user.userId },
    });

    if (!provider) {
      res.status(404).json({
        success: false,
        message: 'Provider profile not found',
      });
      return;
    }

    await updateBankAccount(provider.id, validatedData);

    res.status(200).json({
      success: true,
      message: 'Bank account updated successfully',
    });
  } catch (error: any) {
    console.error('Update bank account error:', error);

    if (error instanceof z.ZodError) {
      res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: error.errors,
      });
      return;
    }

    res.status(400).json({
      success: false,
      message: error.message || 'Failed to update bank account',
    });
  }
};
