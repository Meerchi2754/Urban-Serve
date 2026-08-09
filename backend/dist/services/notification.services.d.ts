/**
 * Create a notification and emit it via Socket.io
 */
export declare const createNotification: (data: {
    userId: number;
    message: string;
    type?: string;
}) => Promise<{
    id: string;
    createdAt: Date;
    userId: number;
    message: string;
    type: string;
    isRead: boolean;
}>;
/**
 * Get all notifications for a user
 */
export declare const getUserNotifications: (userId: number) => Promise<{
    id: string;
    createdAt: Date;
    userId: number;
    message: string;
    type: string;
    isRead: boolean;
}[]>;
/**
 * Mark a single notification as read
 */
export declare const markNotificationRead: (notificationId: string, userId: number) => Promise<import(".prisma/client").Prisma.BatchPayload>;
/**
 * Mark all notifications as read for a user
 */
export declare const markAllNotificationsRead: (userId: number) => Promise<import(".prisma/client").Prisma.BatchPayload>;
/**
 * Get unread notification count
 */
export declare const getUnreadCount: (userId: number) => Promise<number>;
//# sourceMappingURL=notification.services.d.ts.map