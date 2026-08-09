"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUnreadCount = exports.markAllNotificationsRead = exports.markNotificationRead = exports.getUserNotifications = exports.createNotification = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
const socket_util_1 = require("../utils/socket.util");
/**
 * Create a notification and emit it via Socket.io
 */
const createNotification = (data) => __awaiter(void 0, void 0, void 0, function* () {
    const notification = yield prisma_1.default.notification.create({
        data: {
            user_id: data.userId,
            message: data.message,
            type: data.type || 'info',
        },
    });
    // Emit real-time notification to the user's socket room
    (0, socket_util_1.emitNotification)(data.userId, {
        id: notification.id,
        message: notification.message,
        type: notification.type,
        isRead: notification.is_read,
        createdAt: notification.created_at,
    });
    return notification;
});
exports.createNotification = createNotification;
/**
 * Get all notifications for a user
 */
const getUserNotifications = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    return prisma_1.default.notification.findMany({
        where: { user_id: userId },
        orderBy: { created_at: 'desc' },
        take: 50,
    });
});
exports.getUserNotifications = getUserNotifications;
/**
 * Mark a single notification as read
 */
const markNotificationRead = (notificationId, userId) => __awaiter(void 0, void 0, void 0, function* () {
    return prisma_1.default.notification.updateMany({
        where: { id: notificationId, user_id: userId },
        data: { is_read: true },
    });
});
exports.markNotificationRead = markNotificationRead;
/**
 * Mark all notifications as read for a user
 */
const markAllNotificationsRead = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    return prisma_1.default.notification.updateMany({
        where: { user_id: userId, is_read: false },
        data: { is_read: true },
    });
});
exports.markAllNotificationsRead = markAllNotificationsRead;
/**
 * Get unread notification count
 */
const getUnreadCount = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    return prisma_1.default.notification.count({
        where: { user_id: userId, is_read: false },
    });
});
exports.getUnreadCount = getUnreadCount;
//# sourceMappingURL=notification.services.js.map