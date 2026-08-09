import { Response } from 'express';
import { AuthRequest } from '../middleware/middleware';
/**
 * GET /api/v1/notifications
 */
export declare const getNotifications: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * GET /api/v1/notifications/unread-count
 */
export declare const getUnreadNotificationCount: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * PATCH /api/v1/notifications/:id/read
 */
export declare const markAsRead: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * PATCH /api/v1/notifications/read-all
 */
export declare const markAllAsRead: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * POST /api/v1/notifications/test
 * Dev-only: fire a test notification to the logged-in user
 */
export declare const sendTestNotification: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=notification.controller.d.ts.map