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
exports.update = exports.UserController = void 0;
const user_services_1 = require("../services/user.services");
const zod_1 = require("zod");
// Validation schemas
const updateProfileSchema = zod_1.z.object({
    name: zod_1.z.string().min(2).optional(),
    phoneNumber: zod_1.z.string().min(10).max(15).optional(),
    city: zod_1.z.string().optional(),
});
const changePasswordSchema = zod_1.z.object({
    currentPassword: zod_1.z.string().min(6),
    newPassword: zod_1.z.string().min(6),
});
class UserController {
    /**
     * Get current user profile
     * GET /api/v1/user/profile
     */
    static getProfile(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const userId = req.user.userId;
                const profile = yield user_services_1.UserService.getUserProfile(userId);
                res.status(200).json({
                    success: true,
                    data: profile,
                });
            }
            catch (error) {
                console.error('Get profile error:', error);
                res.status(500).json({
                    success: false,
                    message: error.message || 'Failed to fetch profile',
                });
            }
        });
    }
    /**
     * Update user profile
     * PATCH /api/v1/user/profile
     */
    static updateProfile(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const userId = req.user.userId;
                const validatedData = updateProfileSchema.parse(req.body);
                // Build update data conditionally to satisfy exactOptionalPropertyTypes
                const updateData = {};
                if (validatedData.name !== undefined)
                    updateData.name = validatedData.name;
                if (validatedData.phoneNumber !== undefined)
                    updateData.phoneNumber = validatedData.phoneNumber;
                if (validatedData.city !== undefined)
                    updateData.city = validatedData.city;
                const updatedProfile = yield user_services_1.UserService.updateUserProfile(userId, updateData);
                res.status(200).json({
                    success: true,
                    message: 'Profile updated successfully',
                    data: updatedProfile,
                });
            }
            catch (error) {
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
        });
    }
    /**
     * Upload profile photo
     * POST /api/v1/user/profile/photo
     */
    static uploadProfilePhoto(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const userId = req.user.userId;
                const photoUrl = req.body.photoUrl;
                if (!photoUrl) {
                    return res.status(400).json({
                        success: false,
                        message: 'Photo URL is required',
                    });
                }
                const updatedProfile = yield user_services_1.UserService.updateProfilePhoto(userId, photoUrl);
                res.status(200).json({
                    success: true,
                    message: 'Profile photo updated successfully',
                    data: updatedProfile,
                });
            }
            catch (error) {
                console.error('Upload photo error:', error);
                res.status(500).json({
                    success: false,
                    message: error.message || 'Failed to upload photo',
                });
            }
        });
    }
    /**
     * Remove profile photo
     * DELETE /api/v1/user/profile/photo
     */
    static removeProfilePhoto(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const userId = req.user.userId;
                const updatedProfile = yield user_services_1.UserService.updateProfilePhoto(userId, null);
                res.status(200).json({
                    success: true,
                    message: 'Profile photo removed successfully',
                    data: updatedProfile,
                });
            }
            catch (error) {
                console.error('Remove photo error:', error);
                res.status(500).json({
                    success: false,
                    message: error.message || 'Failed to remove photo',
                });
            }
        });
    }
    /**
     * Change password
     * POST /api/v1/user/change-password
     */
    static changePassword(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const userId = req.user.userId;
                const { currentPassword, newPassword } = changePasswordSchema.parse(req.body);
                yield user_services_1.UserService.changePassword(userId, currentPassword, newPassword);
                res.status(200).json({
                    success: true,
                    message: 'Password changed successfully',
                });
            }
            catch (error) {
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
        });
    }
    /**
     * Deactivate account
     * POST /api/v1/user/deactivate
     */
    static deactivateAccount(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const userId = req.user.userId;
                yield user_services_1.UserService.deactivateAccount(userId);
                res.status(200).json({
                    success: true,
                    message: 'Account deactivated successfully',
                });
            }
            catch (error) {
                console.error('Deactivate account error:', error);
                res.status(500).json({
                    success: false,
                    message: error.message || 'Failed to deactivate account',
                });
            }
        });
    }
}
exports.UserController = UserController;
// Legacy export for backward compatibility
exports.update = UserController.updateProfile;
//# sourceMappingURL=user.controller.js.map