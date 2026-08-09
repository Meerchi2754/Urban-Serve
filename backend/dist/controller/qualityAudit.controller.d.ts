import { Response } from 'express';
import { AuthRequest } from '../middleware/middleware';
/**
 * Submit quality audit
 * POST /api/v1/audits
 * @access Private (CONSUMER only)
 */
export declare const submitAudit: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Get audit by booking ID
 * GET /api/v1/audits/booking/:bookingId
 * @access Private (CONSUMER, PROVIDER)
 */
export declare const getAudit: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Get provider audits
 * GET /api/v1/audits/provider/:providerId
 * @access Private (PROVIDER, ADMIN)
 */
export declare const getProviderAuditsController: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Get current provider's audits
 * GET /api/v1/audits/my-audits
 * @access Private (PROVIDER only)
 */
export declare const getMyAudits: (req: AuthRequest, res: Response) => Promise<void>;
//# sourceMappingURL=qualityAudit.controller.d.ts.map