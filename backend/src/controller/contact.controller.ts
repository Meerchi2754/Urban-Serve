import { Request, Response } from 'express';
import { ContactService } from '../services/contact.services';
import { z } from 'zod';
import { AuthRequest } from '../middleware/middleware';

// Validation schemas
const createContactSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  subject: z.string().min(5, 'Subject must be at least 5 characters'),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

const replyContactSchema = z.object({
  replyMessage: z.string().min(10, 'Reply must be at least 10 characters'),
});

export class ContactController {
  /**
   * Submit contact form (Public)
   * POST /api/v1/contact
   */
  static async submitContact(req: Request, res: Response) {
    try {
      const { name, email, subject, message } = createContactSchema.parse(req.body);

      const contactMessage = await ContactService.createContactMessage({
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
    } catch (error: any) {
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
  }

  /**
   * Get all contact messages (Sub-Admin only)
   * GET /api/v1/contact-messages
   */
  static async getContactMessages(req: AuthRequest, res: Response) {
    try {
      const pageParam = req.query.page;
      const limitParam = req.query.limit;
      const statusParam = req.query.status;

      const page = pageParam ? parseInt(pageParam as string) : 1;
      const limit = limitParam ? parseInt(limitParam as string) : 10;
      const status = statusParam && typeof statusParam === 'string' ? statusParam : undefined;

      // Build params object conditionally to satisfy exactOptionalPropertyTypes
      const params: any = { page, limit };
      if (status !== undefined) {
        params.status = status;
      }

      const result = await ContactService.getContactMessages(params);

      res.status(200).json({
        success: true,
        data: result.messages,
        pagination: result.pagination,
      });
    } catch (error: any) {
      console.error('Get contact messages error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch messages',
      });
    }
  }

  /**
   * Get single contact message (Sub-Admin only)
   * GET /api/v1/contact-messages/:id
   */
  static async getContactMessage(req: AuthRequest, res: Response) {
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

      const message = await ContactService.getContactMessageById(messageId);

      res.status(200).json({
        success: true,
        data: message,
      });
    } catch (error: any) {
      console.error('Get contact message error:', error);
      res.status(error.message === 'Message not found' ? 404 : 500).json({
        success: false,
        message: error.message || 'Failed to fetch message',
      });
    }
  }

  /**
   * Reply to contact message (Sub-Admin only)
   * POST /api/v1/contact-messages/:id/reply
   */
  static async replyToMessage(req: AuthRequest, res: Response) {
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
      const subAdminId = req.user!.userId;

      if (isNaN(messageId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid message ID format',
        });
      }

      const result = await ContactService.replyToMessage(
        messageId,
        replyMessage,
        subAdminId
      );

      res.status(200).json({
        success: true,
        message: 'Reply sent successfully',
        data: result,
      });
    } catch (error: any) {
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
  }

  /**
   * Mark message as resolved (Sub-Admin only)
   * PATCH /api/v1/contact-messages/:id/resolve
   */
  static async resolveMessage(req: AuthRequest, res: Response) {
    try {
      const idParam = req.params.id;
      
      if (!idParam || typeof idParam !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'Invalid message ID',
        });
      }

      const messageId = parseInt(idParam);
      const subAdminId = req.user!.userId;

      if (isNaN(messageId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid message ID format',
        });
      }

      const result = await ContactService.resolveMessage(messageId, subAdminId);

      res.status(200).json({
        success: true,
        message: 'Message marked as resolved',
        data: result,
      });
    } catch (error: any) {
      console.error('Resolve message error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to resolve message',
      });
    }
  }

  /**
   * Get contact message statistics (Sub-Admin only)
   * GET /api/v1/contact-messages/stats
   */
  static async getMessageStats(req: AuthRequest, res: Response) {
    try {
      const stats = await ContactService.getMessageStats();

      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error: any) {
      console.error('Get message stats error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch stats',
      });
    }
  }
}
