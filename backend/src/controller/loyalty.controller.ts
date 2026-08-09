import { Response } from 'express';
import { AuthRequest } from '../middleware/middleware';
import { LoyaltyService } from '../services/loyalty.services';

export class LoyaltyController {
  /**
   * Get loyalty wallet balance
   * GET /api/v1/consumer/loyalty-wallet
   */
  static async getWallet(req: AuthRequest, res: Response) {
    try {
      const userId = req.user!.userId;
      const wallet = await LoyaltyService.getOrCreateWallet(userId);

      res.status(200).json({
        success: true,
        data: wallet,
      });
    } catch (error: any) {
      console.error('Get wallet error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch loyalty wallet',
      });
    }
  }

  /**
   * Get loyalty transaction history
   * GET /api/v1/consumer/loyalty-transactions
   */
  static async getTransactions(req: AuthRequest, res: Response) {
    try {
      const userId = req.user!.userId;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const data = await LoyaltyService.getTransactionHistory(userId, page, limit);

      res.status(200).json({
        success: true,
        data,
      });
    } catch (error: any) {
      console.error('Get transactions error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch transactions',
      });
    }
  }
}
