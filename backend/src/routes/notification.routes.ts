import { Router } from 'express';
import { protect } from '../middleware/middleware';
import {
  getNotifications,
  getUnreadNotificationCount,
  markAsRead,
  markAllAsRead,
  sendTestNotification,
} from '../controller/notification.controller';

const router = Router();

router.get('/', protect, getNotifications);
router.get('/unread-count', protect, getUnreadNotificationCount);
router.post('/test', protect, sendTestNotification);
router.patch('/read-all', protect, markAllAsRead);
router.patch('/:id/read', protect, markAsRead);

export default router;
