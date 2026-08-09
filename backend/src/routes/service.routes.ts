import { Router } from 'express';
import * as serviceController from '../controller/service.controller';
import { protect, authorize } from '../middleware/middleware';

const router = Router();

// Public routes
router.get('/', serviceController.getServices);

// Provider routes - Must come before /:id to avoid route conflicts
router.get('/my-services', protect, authorize('PROVIDER'), serviceController.getMyServices);
router.post('/', protect, authorize('PROVIDER'), serviceController.createService);
router.patch('/:id', protect, authorize('PROVIDER'), serviceController.updateService);
router.delete('/:id', protect, authorize('PROVIDER'), serviceController.deleteService);
router.patch('/:id/toggle-status', protect, authorize('PROVIDER'), serviceController.toggleServiceStatus);

// Public route - Must come after specific routes
router.get('/:id', serviceController.getServiceById);
router.get('/:id/reviews', serviceController.getServiceReviews);

// Admin/Sub-admin routes
router.patch(
  '/:id/approve',
  protect,
  authorize('ADMIN', 'SUB_ADMIN'),
  serviceController.approveService
);
router.patch(
  '/:id/reject',
  protect,
  authorize('ADMIN', 'SUB_ADMIN'),
  serviceController.rejectService
);

export default router;
