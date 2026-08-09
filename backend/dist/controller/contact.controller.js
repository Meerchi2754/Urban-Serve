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
exports.ContactController = void 0;
const contact_services_1 = require("../services/contact.services");
const zod_1 = require("zod");
// Validation schemas
const createContactSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'Name must be at least 2 characters'),
    email: zod_1.z.string().email('Invalid email address'),
    subject: zod_1.z.string().min(5, 'Subject must be at least 5 characters'),
    message: zod_1.z.string().min(10, 'Message must be at least 10 characters'),
});
const replyContactSchema = zod_1.z.object({
    replyMessage: zod_1.z.string().min(10, 'Reply must be at least 10 characters'),
});
class ContactController {
    /**
     * Submit contact form (Public)
     * POST /api/v1/contact
     */
    static submitContact(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { name, email, subject, message } = createContactSchema.parse(req.body);
                const contactMessage = yield contact_services_1.ContactService.createContactMessage({
                    name,
                    email,
                    subject,
                    message,
                });
                res.status(201).json({
                    success: true,
                    message: 'Message sent successfully! We will respond within 24 hours.',
                    data: contactMessage,
                });
            }
            catch (error) {
                console.error('Submit contact error:', error);
                if (error.name === 'ZodError') {
                    return res.status(400).json({
                        success: false,
                        message: 'Validation error',
                        errors: error.errors,
                    });
                }
                res.status(500).json({
                    success: false,
                    message: error.message || 'Failed to send message',
                });
            }
        });
    }
    /**
     * Get all contact messages (Sub-Admin only)
     * GET /api/v1/contact-messages
     */
    static getContactMessages(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const pageParam = req.query.page;
                const limitParam = req.query.limit;
                const statusParam = req.query.status;
                const page = pageParam ? parseInt(pageParam) : 1;
                const limit = limitParam ? parseInt(limitParam) : 10;
                const status = statusParam && typeof statusParam === 'string' ? statusParam : undefined;
                // Build params object conditionally to satisfy exactOptionalPropertyTypes
                const params = { page, limit };
                if (status !== undefined) {
                    params.status = status;
                }
                const result = yield contact_services_1.ContactService.getContactMessages(params);
                res.status(200).json({
                    success: true,
                    data: result.messages,
                    pagination: result.pagination,
                });
            }
            catch (error) {
                console.error('Get contact messages error:', error);
                res.status(500).json({
                    success: false,
                    message: error.message || 'Failed to fetch messages',
                });
            }
        });
    }
    /**
     * Get single contact message (Sub-Admin only)
     * GET /api/v1/contact-messages/:id
     */
    static getContactMessage(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const idParam = req.params.id;
                if (!idParam || typeof idParam !== 'string') {
                    return res.status(400).json({
                        success: false,
                        message: 'Invalid message ID',
                    });
                }
                const messageId = parseInt(idParam);
                if (isNaN(messageId)) {
                    return res.status(400).json({
                        success: false,
                        message: 'Invalid message ID format',
                    });
                }
                const message = yield contact_services_1.ContactService.getContactMessageById(messageId);
                res.status(200).json({
                    success: true,
                    data: message,
                });
            }
            catch (error) {
                console.error('Get contact message error:', error);
                res.status(error.message === 'Message not found' ? 404 : 500).json({
                    success: false,
                    message: error.message || 'Failed to fetch message',
                });
            }
        });
    }
    /**
     * Reply to contact message (Sub-Admin only)
     * POST /api/v1/contact-messages/:id/reply
     */
    static replyToMessage(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const idParam = req.params.id;
                if (!idParam || typeof idParam !== 'string') {
                    return res.status(400).json({
                        success: false,
                        message: 'Invalid message ID',
                    });
                }
                const messageId = parseInt(idParam);
                const { replyMessage } = replyContactSchema.parse(req.body);
                const subAdminId = req.user.userId;
                if (isNaN(messageId)) {
                    return res.status(400).json({
                        success: false,
                        message: 'Invalid message ID format',
                    });
                }
                const result = yield contact_services_1.ContactService.replyToMessage(messageId, replyMessage, subAdminId);
                res.status(200).json({
                    success: true,
                    message: 'Reply sent successfully',
                    data: result,
                });
            }
            catch (error) {
                console.error('Reply to message error:', error);
                if (error.name === 'ZodError') {
                    return res.status(400).json({
                        success: false,
                        message: 'Validation error',
                        errors: error.errors,
                    });
                }
                res.status(500).json({
                    success: false,
                    message: error.message || 'Failed to send reply',
                });
            }
        });
    }
    /**
     * Mark message as resolved (Sub-Admin only)
     * PATCH /api/v1/contact-messages/:id/resolve
     */
    static resolveMessage(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const idParam = req.params.id;
                if (!idParam || typeof idParam !== 'string') {
                    return res.status(400).json({
                        success: false,
                        message: 'Invalid message ID',
                    });
                }
                const messageId = parseInt(idParam);
                const subAdminId = req.user.userId;
                if (isNaN(messageId)) {
                    return res.status(400).json({
                        success: false,
                        message: 'Invalid message ID format',
                    });
                }
                const result = yield contact_services_1.ContactService.resolveMessage(messageId, subAdminId);
                res.status(200).json({
                    success: true,
                    message: 'Message marked as resolved',
                    data: result,
                });
            }
            catch (error) {
                console.error('Resolve message error:', error);
                res.status(500).json({
                    success: false,
                    message: error.message || 'Failed to resolve message',
                });
            }
        });
    }
    /**
     * Get contact message statistics (Sub-Admin only)
     * GET /api/v1/contact-messages/stats
     */
    static getMessageStats(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const stats = yield contact_services_1.ContactService.getMessageStats();
                res.status(200).json({
                    success: true,
                    data: stats,
                });
            }
            catch (error) {
                console.error('Get message stats error:', error);
                res.status(500).json({
                    success: false,
                    message: error.message || 'Failed to fetch stats',
                });
            }
        });
    }
}
exports.ContactController = ContactController;
//# sourceMappingURL=contact.controller.js.map