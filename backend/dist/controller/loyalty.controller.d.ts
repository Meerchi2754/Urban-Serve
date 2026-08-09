import { Response } from 'express';
import { AuthRequest } from '../middleware/middleware';
export declare class LoyaltyController {
    /**
     * Get loyalty wallet balance
     * GET /api/v1/consumer/loyalty-wallet
     */
    static getWallet(req: AuthRequest, res: Response): Promise<void>;
    /**
     * Get loyalty transaction history
     * GET /api/v1/consumer/loyalty-transactions
     */
    static getTransactions(req: AuthRequest, res: Response): Promise<void>;
}
//# sourceMappingURL=loyalty.controller.d.ts.map