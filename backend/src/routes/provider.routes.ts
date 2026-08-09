import { Router } from "express";
import multer from "multer";

import {
  update,
  servicesCreate,
  getEarningsSummary,
  getTransactions,
  getWithdrawals,
  requestWithdrawal,
  getBankAccount,
  updateBankAccount,
  getProfile,
  updateProfile,
  uploadProfilePhoto,
} from "../controller/provider.controller";
import { protect, isProvider } from "../middleware/middleware";

const providerRouter = Router();

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

// Profile management
providerRouter.get("/profile", protect, isProvider, getProfile);
providerRouter.patch("/profile", protect, isProvider, updateProfile);
providerRouter.post("/profile/photo", protect, isProvider, upload.single('profilePhoto'), uploadProfilePhoto);
providerRouter.patch("/update", protect, update); // Legacy endpoint

// Service management
providerRouter.post("/createService", isProvider, servicesCreate);

// Earnings management
providerRouter.get("/earnings/summary", protect, isProvider, getEarningsSummary);
providerRouter.get("/earnings/transactions", protect, isProvider, getTransactions);
providerRouter.get("/earnings/withdrawals", protect, isProvider, getWithdrawals);
providerRouter.post("/earnings/withdraw", protect, isProvider, requestWithdrawal);

// Bank account management
providerRouter.get("/earnings/bank-account", protect, isProvider, getBankAccount);
providerRouter.put("/earnings/bank-account", protect, isProvider, updateBankAccount);

export default providerRouter;
