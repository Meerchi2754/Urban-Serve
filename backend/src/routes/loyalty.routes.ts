import { Router } from 'express';
import { LoyaltyController } from '../controller/loyalty.controller';
import { protect } from '../middleware/middleware';

const loyaltyRouter = Router();

// Get loyalty wallet
loyaltyRouter.get('/wallet', protect, LoyaltyController.getWallet);

// Get transaction history
loyaltyRouter.get('/transactions', protect, LoyaltyController.getTransactions);

export default loyaltyRouter;
