import { Router } from 'express';
import multer from 'multer';
import { protect } from '../middleware/middleware';
import {
  submitAudit,
  getAudit,
  getProviderAuditsController,
  getMyAudits,
} from '../controller/qualityAudit.controller';

const router = Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req: any, file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) => {
    cb(null, 'uploads/temp'); // Temporary storage before Cloudinary upload
  },
  filename: (req: any, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + '-' + file.originalname);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit per file
  },
  fileFilter: (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    // Accept images only
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

/**
 * Quality Audit Routes
 */

// Submit quality audit (with photo uploads)
router.post(
  '/',
  protect,
  upload.fields([
    { name: 'photos', maxCount: 5 },
    { name: 'issuePhotos', maxCount: 3 },
  ]),
  submitAudit
);

// Get audit by booking ID
router.get('/booking/:bookingId', protect, getAudit);

// Get current provider's audits
router.get('/my-audits', protect, getMyAudits);

// Get provider audits
router.get('/provider/:providerId', protect, getProviderAuditsController);

export default router;
