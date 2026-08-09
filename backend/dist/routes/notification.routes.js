"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const middleware_1 = require("../middleware/middleware");
const notification_controller_1 = require("../controller/notification.controller");
const router = (0, express_1.Router)();
router.get('/', middleware_1.protect, notification_controller_1.getNotifications);
router.get('/unread-count', middleware_1.protect, notification_controller_1.getUnreadNotificationCount);
router.post('/test', middleware_1.protect, notification_controller_1.sendTestNotification);
router.patch('/read-all', middleware_1.protect, notification_controller_1.markAllAsRead);
router.patch('/:id/read', middleware_1.protect, notification_controller_1.markAsRead);
exports.default = router;
//# sourceMappingURL=notification.routes.js.map