import { Router } from 'express';
import { protect } from '../middleware/middleware';
import {
  getSummary,
  getBreakdown,
  getMonthly,
  withdraw,
  getWithdrawals,
  updateBank,
} from '../controller/earnings.controller';

const router = Router();

/**
 * Earnings Routes
 * All routes require authentication and PROVIDER role
 */

router.get('/summary', protect, getSummary);
router.get('/breakdown', protect, getBreakdown);
router.get('/monthly', protect, getMonthly);
router.post('/withdraw', protect, withdraw);
router.get('/withdrawals', protect, getWithdrawals);
router.patch('/bank-account', protect, updateBank);

export default router;
