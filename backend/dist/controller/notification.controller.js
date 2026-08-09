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
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendTestNotification = exports.markAllAsRead = exports.markAsRead = exports.getUnreadNotificationCount = exports.getNotifications = void 0;
const notification_services_1 = require("../services/notification.services");
/**
 * GET /api/v1/notifications
 */
const getNotifications = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }
        const notifications = yield (0, notification_services_1.getUserNotifications)(req.user.userId);
        res.status(200).json({ success: true, data: notifications });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
exports.getNotifications = getNotifications;
/**
 * GET /api/v1/notifications/unread-count
 */
const getUnreadNotificationCount = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }
        const count = yield (0, notification_services_1.getUnreadCount)(req.user.userId);
        res.status(200).json({ success: true, data: { count } });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
exports.getUnreadNotificationCount = getUnreadNotificationCount;
/**
 * PATCH /api/v1/notifications/:id/read
 */
const markAsRead = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }
        const id = req.params['id'];
        yield (0, notification_services_1.markNotificationRead)(id, req.user.userId);
        res.status(200).json({ success: true, message: 'Notification marked as read' });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
exports.markAsRead = markAsRead;
/**
 * PATCH /api/v1/notifications/read-all
 */
const markAllAsRead = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }
        yield (0, notification_services_1.markAllNotificationsRead)(req.user.userId);
        res.status(200).json({ success: true, message: 'All notifications marked as read' });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
exports.markAllAsRead = markAllAsRead;
/**
 * POST /api/v1/notifications/test
 * Dev-only: fire a test notification to the logged-in user
 */
const sendTestNotification = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }
        const { message = 'Test notification!', type = 'success' } = req.body;
        const notification = yield (0, notification_services_1.createNotification)({
            userId: req.user.userId,
            message,
            type,
        });
        res.status(201).json({ success: true, data: notification });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});
exports.sendTestNotification = sendTestNotification;
//# sourceMappingURL=notification.controller.js.map