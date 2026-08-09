import { Router, Request, Response } from 'express';
import authRoutes from './auth.routes';
import serviceRoutes from './service.routes';
import categoryRoutes from './category.routes';
import dashboardRoutes from './dashboard.routes';
import bookingRoutes from './booking.routes';
import analyticsRoutes from './analytics.routes';
import paymentRoutes from './payment.routes';
import qualityAuditRoutes from './qualityAudit.routes';
import adminRoutes from './admin.routes';
import contactRoutes from './contact.routes';
import providerRoutes from './provider.routes';
import userRoutes from './user.routes';
import achievementRoutes from './achievement.routes';
import earningsRoutes from './earnings.routes';
import loyaltyRoutes from './loyalty.routes';
import subadminRoutes from './subadmin.routes';

const router = Router();

// API version prefix: /api/v1
router.use('/v1/auth', authRoutes);
router.use('/v1/services', serviceRoutes);
router.use('/v1/categories', categoryRoutes);
router.use('/v1/dashboard', dashboardRoutes);
router.use('/v1/bookings', bookingRoutes);
router.use('/v1/analytics', analyticsRoutes);
router.use('/v1/payments', paymentRoutes);
router.use('/v1/audits', qualityAuditRoutes);
router.use('/v1/admin', adminRoutes);
router.use('/v1/contact', contactRoutes);
router.use('/v1/provider', providerRoutes);
router.use('/v1/user', userRoutes);
router.use('/v1/loyalty', loyaltyRoutes);
router.use('/v1/achievements', achievementRoutes);
router.use('/v1/earnings', earningsRoutes);
router.use('/v1/subadmin', subadminRoutes);

// Health check endpoint
router.get('/health', (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'Urban Rozgar API is running',
    timestamp: new Date().toISOString(),
  });
});

export default router;
