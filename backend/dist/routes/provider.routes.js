"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const provider_controller_1 = require("../controller/provider.controller");
const middleware_1 = require("../middleware/middleware");
const providerRouter = (0, express_1.Router)();
// Configure multer for file uploads
const storage = multer_1.default.memoryStorage();
const upload = (0, multer_1.default)({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB limit
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        }
        else {
            cb(new Error('Only image files are allowed'));
        }
    },
});
// Profile management
providerRouter.get("/profile", middleware_1.protect, middleware_1.isProvider, provider_controller_1.getProfile);
providerRouter.patch("/profile", middleware_1.protect, middleware_1.isProvider, provider_controller_1.updateProfile);
providerRouter.post("/profile/photo", middleware_1.protect, middleware_1.isProvider, upload.single('profilePhoto'), provider_controller_1.uploadProfilePhoto);
providerRouter.patch("/update", middleware_1.protect, provider_controller_1.update); // Legacy endpoint
// Service management
providerRouter.post("/createService", middleware_1.isProvider, provider_controller_1.servicesCreate);
// Earnings management
providerRouter.get("/earnings/summary", middleware_1.protect, middleware_1.isProvider, provider_controller_1.getEarningsSummary);
providerRouter.get("/earnings/transactions", middleware_1.protect, middleware_1.isProvider, provider_controller_1.getTransactions);
providerRouter.get("/earnings/withdrawals", middleware_1.protect, middleware_1.isProvider, provider_controller_1.getWithdrawals);
providerRouter.post("/earnings/withdraw", middleware_1.protect, middleware_1.isProvider, provider_controller_1.requestWithdrawal);
// Bank account management
providerRouter.get("/earnings/bank-account", middleware_1.protect, middleware_1.isProvider, provider_controller_1.getBankAccount);
providerRouter.put("/earnings/bank-account", middleware_1.protect, middleware_1.isProvider, provider_controller_1.updateBankAccount);
exports.default = providerRouter;
//# sourceMappingURL=provider.routes.js.map