import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/middleware';
export declare class ContactController {
    /**
     * Submit contact form (Public)
     * POST /api/v1/contact
     */
    static submitContact(req: Request, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    /**
     * Get all contact messages (Sub-Admin only)
     * GET /api/v1/contact-messages
     */
    static getContactMessages(req: AuthRequest, res: Response): Promise<void>;
    /**
     * Get single contact message (Sub-Admin only)
     * GET /api/v1/contact-messages/:id
     */
    static getContactMessage(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    /**
     * Reply to contact message (Sub-Admin only)
     * POST /api/v1/contact-messages/:id/reply
     */
    static replyToMessage(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    /**
     * Mark message as resolved (Sub-Admin only)
     * PATCH /api/v1/contact-messages/:id/resolve
     */
    static resolveMessage(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    /**
     * Get contact message statistics (Sub-Admin only)
     * GET /api/v1/contact-messages/stats
     */
    static getMessageStats(req: AuthRequest, res: Response): Promise<void>;
}
//# sourceMappingURL=contact.controller.d.ts.map