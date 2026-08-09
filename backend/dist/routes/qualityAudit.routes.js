"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const middleware_1 = require("../middleware/middleware");
const qualityAudit_controller_1 = require("../controller/qualityAudit.controller");
const router = (0, express_1.Router)();
// Configure multer for file uploads
const storage = multer_1.default.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/temp'); // Temporary storage before Cloudinary upload
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, file.fieldname + '-' + uniqueSuffix + '-' + file.originalname);
    },
});
const upload = (0, multer_1.default)({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB limit per file
    },
    fileFilter: (req, file, cb) => {
        // Accept images only
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        }
        else {
            cb(new Error('Only image files are allowed'));
        }
    },
});
/**
 * Quality Audit Routes
 */
// Submit quality audit (with photo uploads)
router.post('/', middleware_1.protect, upload.fields([
    { name: 'photos', maxCount: 5 },
    { name: 'issuePhotos', maxCount: 3 },
]), qualityAudit_controller_1.submitAudit);
// Get audit by booking ID
router.get('/booking/:bookingId', middleware_1.protect, qualityAudit_controller_1.getAudit);
// Get current provider's audits
router.get('/my-audits', middleware_1.protect, qualityAudit_controller_1.getMyAudits);
// Get provider audits
router.get('/provider/:providerId', middleware_1.protect, qualityAudit_controller_1.getProviderAuditsController);
exports.default = router;
//# sourceMappingURL=qualityAudit.routes.js.map