import { Request, Response } from 'express';
import { UserService } from '../services/user.services';
import { AuthRequest } from '../middleware/middleware';
import { z } from 'zod';

// Validation schemas
const updateProfileSchema = z.object({
  name: z.string().min(2).optional(),
  phoneNumber: z.string().min(10).max(15).optional(),
  city: z.string().optional(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(6),
  newPassword: z.string().min(6),
});

export class UserController {
  /**
   * Get current user profile
   * GET /api/v1/user/profile
   */
  static async getProfile(req: AuthRequest, res: Response) {
    try {
      const userId = req.user!.userId;
      const profile = await UserService.getUserProfile(userId);

      res.status(200).json({
        success: true,
        data: profile,
      });
    } catch (error: any) {
      console.error('Get profile error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to fetch profile',
      });
    }
  }

  /**
   * Update user profile
   * PATCH /api/v1/user/profile
   */
  static async updateProfile(req: AuthRequest, res: Response) {
    try {
      const userId = req.user!.userId;
      const validatedData = updateProfileSchema.parse(req.body);

      // Build update data conditionally to satisfy exactOptionalPropertyTypes
      const updateData: any = {};
      if (validatedData.name !== undefined) updateData.name = validatedData.name;
      if (validatedData.phoneNumber !== undefined) updateData.phoneNumber = validatedData.phoneNumber;
      if (validatedData.city !== undefined) updateData.city = validatedData.city;

      const updatedProfile = await UserService.updateUserProfile(userId, updateData);

      res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        data: updatedProfile,
      });
    } catch (error: any) {
      console.error('Update profile error:', error);

      if (error.name === 'ZodError') {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors,
        });
      }

      res.status(500).json({
        success: false,
        message: error.message || 'Failed to update profile',
      });
    }
  }

  /**
   * Upload profile photo
   * POST /api/v1/user/profile/photo
   */
  static async uploadProfilePhoto(req: AuthRequest, res: Response) {
    try {
      const userId = req.user!.userId;
      const photoUrl = req.body.photoUrl;

      if (!photoUrl) {
        return res.status(400).json({
          success: false,
          message: 'Photo URL is required',
        });
      }

      const updatedProfile = await UserService.updateProfilePhoto(userId, photoUrl);

      res.status(200).json({
        success: true,
        message: 'Profile photo updated successfully',
        data: updatedProfile,
      });
    } catch (error: any) {
      console.error('Upload photo error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to upload photo',
      });
    }
  }

  /**
   * Remove profile photo
   * DELETE /api/v1/user/profile/photo
   */
  static async removeProfilePhoto(req: AuthRequest, res: Response) {
    try {
      const userId = req.user!.userId;

      const updatedProfile = await UserService.updateProfilePhoto(userId, null);

      res.status(200).json({
        success: true,
        message: 'Profile photo removed successfully',
        data: updatedProfile,
      });
    } catch (error: any) {
      console.error('Remove photo error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to remove photo',
      });
    }
  }

  /**
   * Change password
   * POST /api/v1/user/change-password
   */
  static async changePassword(req: AuthRequest, res: Response) {
    try {
      const userId = req.user!.userId;
      const { currentPassword, newPassword } = changePasswordSchema.parse(req.body);

      await UserService.changePassword(userId, currentPassword, newPassword);

      res.status(200).json({
        success: true,
        message: 'Password changed successfully',
      });
    } catch (error: any) {
      console.error('Change password error:', error);

      if (error.name === 'ZodError') {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors,
        });
      }

      res.status(error.message === 'Current password is incorrect' ? 400 : 500).json({
        success: false,
        message: error.message || 'Failed to change password',
      });
    }
  }

  /**
   * Deactivate account
   * POST /api/v1/user/deactivate
   */
  static async deactivateAccount(req: AuthRequest, res: Response) {
    try {
      const userId = req.user!.userId;
      await UserService.deactivateAccount(userId);

      res.status(200).json({
        success: true,
        message: 'Account deactivated successfully',
      });
    } catch (error: any) {
      console.error('Deactivate account error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to deactivate account',
      });
    }
  }
}

// Legacy export for backward compatibility
export const update = UserController.updateProfile;
