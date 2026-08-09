import prisma from '../config/prisma';
import { emitNotification } from '../utils/socket.util';

/**
 * Create a notification and emit it via Socket.io
 */
export const createNotification = async (data: {
  userId: number;
  message: string;
  type?: string;
}) => {
  const notification = await prisma.notification.create({
    data: {
      userId: data.userId,
      message: data.message,
      type: data.type || 'info',
    },
  });

  // Emit real-time notification to the user's socket room
  emitNotification(data.userId, {
    id: notification.id,
    message: notification.message,
    type: notification.type,
    isRead: notification.isRead,
    createdAt: notification.createdAt,
  });

  return notification;
};

/**
 * Get all notifications for a user
 */
export const getUserNotifications = async (userId: number) => {
  return prisma.notification.findMany({
    where: { userId: userId },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
};

/**
 * Mark a single notification as read
 */
export const markNotificationRead = async (notificationId: string, userId: number) => {
  return prisma.notification.updateMany({
    where: { id: notificationId, userId: userId },
    data: { isRead: true },
  });
};

/**
 * Mark all notifications as read for a user
 */
export const markAllNotificationsRead = async (userId: number) => {
  return prisma.notification.updateMany({
    where: { userId: userId, isRead: false },
    data: { isRead: true },
  });
};

/**
 * Get unread notification count
 */
export const getUnreadCount = async (userId: number) => {
  return prisma.notification.count({
    where: { userId: userId, isRead: false },
  });
};
