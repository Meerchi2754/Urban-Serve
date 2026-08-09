"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const contact_controller_1 = require("../controller/contact.controller");
const middleware_1 = require("../middleware/middleware");
const router = (0, express_1.Router)();
// Public route - submit contact form
router.post('/', contact_controller_1.ContactController.submitContact);
// Sub-Admin routes - manage contact messages
router.get('/messages/stats', middleware_1.protect, (0, middleware_1.authorize)('SUB_ADMIN', 'ADMIN'), contact_controller_1.ContactController.getMessageStats);
router.get('/messages', middleware_1.protect, (0, middleware_1.authorize)('SUB_ADMIN', 'ADMIN'), contact_controller_1.ContactController.getContactMessages);
router.get('/messages/:id', middleware_1.protect, (0, middleware_1.authorize)('SUB_ADMIN', 'ADMIN'), contact_controller_1.ContactController.getContactMessage);
router.post('/messages/:id/reply', middleware_1.protect, (0, middleware_1.authorize)('SUB_ADMIN', 'ADMIN'), contact_controller_1.ContactController.replyToMessage);
router.patch('/messages/:id/resolve', middleware_1.protect, (0, middleware_1.authorize)('SUB_ADMIN', 'ADMIN'), contact_controller_1.ContactController.resolveMessage);
exports.default = router;
//# sourceMappingURL=contact.routes.js.map