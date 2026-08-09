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
exports.ContactService = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
const email_util_1 = require("../utils/email.util");
class ContactService {
    /**
     * Create a new contact message
     */
    static createContactMessage(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const { name, email, subject, message } = data;
            // Create contact message in database
            const contactMessage = yield prisma_1.default.contactMessage.create({
                data: {
                    name,
                    email,
                    subject,
                    message,
                    status: 'NEW',
                },
            });
            // Send notification email to admin/sub-admin
            try {
                yield (0, email_util_1.sendEmail)({
                    to: process.env.ADMIN_EMAIL || 'admin@urbanserve.com',
                    subject: `New Contact Message: ${subject}`,
                    html: `
          <h2>New Contact Message Received</h2>
          <p><strong>From:</strong> ${name} (${email})</p>
          <p><strong>Subject:</strong> ${subject}</p>
          <p><strong>Message:</strong></p>
          <p>${message}</p>
          <br>
          <p>Please log in to the admin panel to respond.</p>
        `,
                });
            }
            catch (emailError) {
                console.error('Failed to send notification email:', emailError);
                // Don't fail the request if email fails
            }
            return contactMessage;
        });
    }
    /**
     * Get all contact messages with pagination and filters
     */
    static getContactMessages(params) {
        return __awaiter(this, void 0, void 0, function* () {
            const { page, limit, status } = params;
            const skip = (page - 1) * limit;
            // Build where clause
            const where = {};
            if (status) {
                where.status = status.toUpperCase();
            }
            // Get messages
            const messages = yield prisma_1.default.contactMessage.findMany({
                where,
                skip,
                take: limit,
                orderBy: {
                    createdAt: 'desc',
                },
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                        },
                    },
                },
            });
            // Get total count
            const total = yield prisma_1.default.contactMessage.count({ where });
            return {
                messages,
                pagination: {
                    page,
                    limit,
                    total,
                    totalPages: Math.ceil(total / limit),
                },
            };
        });
    }
    /**
     * Get single contact message by ID
     */
    static getContactMessageById(messageId) {
        return __awaiter(this, void 0, void 0, function* () {
            const message = yield prisma_1.default.contactMessage.findUnique({
                where: { id: messageId },
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                        },
                    },
                },
            });
            if (!message) {
                throw new Error('Message not found');
            }
            return message;
        });
    }
    /**
     * Reply to a contact message
     */
    static replyToMessage(messageId, replyMessage, subAdminId) {
        return __awaiter(this, void 0, void 0, function* () {
            // Get the contact message
            const contactMessage = yield prisma_1.default.contactMessage.findUnique({
                where: { id: messageId },
            });
            if (!contactMessage) {
                throw new Error('Message not found');
            }
            // Update message with reply
            const updatedMessage = yield prisma_1.default.contactMessage.update({
                where: { id: messageId },
                data: {
                    reply: replyMessage,
                    repliedAt: new Date(),
                    status: 'RESOLVED',
                    userId: subAdminId,
                },
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                        },
                    },
                },
            });
            // Send reply email to the user
            try {
                yield (0, email_util_1.sendEmail)({
                    to: contactMessage.email,
                    subject: `Re: ${contactMessage.subject}`,
                    html: `
          <h2>Response to Your Message</h2>
          <p>Dear ${contactMessage.name},</p>
          <p>Thank you for contacting Urban Rozgar. Here is our response to your inquiry:</p>
          <br>
          <p><strong>Your Message:</strong></p>
          <p>${contactMessage.message}</p>
          <br>
          <p><strong>Our Response:</strong></p>
          <p>${replyMessage}</p>
          <br>
          <p>If you have any further questions, please don't hesitate to contact us again.</p>
          <br>
          <p>Best regards,<br>Urban Rozgar Support Team</p>
        `,
                });
            }
            catch (emailError) {
                console.error('Failed to send reply email:', emailError);
                // Don't fail the request if email fails
            }
            return updatedMessage;
        });
    }
    /**
     * Mark message as resolved without reply
     */
    static resolveMessage(messageId, subAdminId) {
        return __awaiter(this, void 0, void 0, function* () {
            const message = yield prisma_1.default.contactMessage.findUnique({
                where: { id: messageId },
            });
            if (!message) {
                throw new Error('Message not found');
            }
            const updatedMessage = yield prisma_1.default.contactMessage.update({
                where: { id: messageId },
                data: {
                    status: 'RESOLVED',
                    userId: subAdminId,
                },
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                        },
                    },
                },
            });
            return updatedMessage;
        });
    }
    /**
     * Get contact message statistics
     */
    static getMessageStats() {
        return __awaiter(this, void 0, void 0, function* () {
            const [total, newMessages, resolvedMessages] = yield Promise.all([
                prisma_1.default.contactMessage.count(),
                prisma_1.default.contactMessage.count({ where: { status: 'NEW' } }),
                prisma_1.default.contactMessage.count({ where: { status: 'RESOLVED' } }),
            ]);
            return {
                total,
                new: newMessages,
                resolved: resolvedMessages,
            };
        });
    }
}
exports.ContactService = ContactService;
//# sourceMappingURL=contact.services.js.map