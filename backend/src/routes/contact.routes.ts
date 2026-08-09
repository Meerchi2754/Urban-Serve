import { Router } from 'express';
import { ContactController } from '../controller/contact.controller';
import { protect, authorize } from '../middleware/middleware';

const router = Router();

// Public route - submit contact form
router.post('/', ContactController.submitContact);

// Sub-Admin routes - manage contact messages
router.get(
  '/messages/stats',
  protect,
  authorize('SUB_ADMIN', 'ADMIN'),
  ContactController.getMessageStats
);

router.get(
  '/messages',
  protect,
  authorize('SUB_ADMIN', 'ADMIN'),
  ContactController.getContactMessages
);

router.get(
  '/messages/:id',
  protect,
  authorize('SUB_ADMIN', 'ADMIN'),
  ContactController.getContactMessage
);

router.post(
  '/messages/:id/reply',
  protect,
  authorize('SUB_ADMIN', 'ADMIN'),
  ContactController.replyToMessage
);

router.patch(
  '/messages/:id/resolve',
  protect,
  authorize('SUB_ADMIN', 'ADMIN'),
  ContactController.resolveMessage
);

export default router;
