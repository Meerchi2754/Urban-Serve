import { Response } from 'express';
import { AuthRequest } from '../middleware/middleware';
export declare class UserController {
    /**
     * Get current user profile
     * GET /api/v1/user/profile
     */
    static getProfile(req: AuthRequest, res: Response): Promise<void>;
    /**
     * Update user profile
     * PATCH /api/v1/user/profile
     */
    static updateProfile(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    /**
     * Upload profile photo
     * POST /api/v1/user/profile/photo
     */
    static uploadProfilePhoto(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    /**
     * Remove profile photo
     * DELETE /api/v1/user/profile/photo
     */
    static removeProfilePhoto(req: AuthRequest, res: Response): Promise<void>;
    /**
     * Change password
     * POST /api/v1/user/change-password
     */
    static changePassword(req: AuthRequest, res: Response): Promise<Response<any, Record<string, any>> | undefined>;
    /**
     * Deactivate account
     * POST /api/v1/user/deactivate
     */
    static deactivateAccount(req: AuthRequest, res: Response): Promise<void>;
}
export declare const update: typeof UserController.updateProfile;
//# sourceMappingURL=user.controller.d.ts.map