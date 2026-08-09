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
exports.updateService = exports.UserService = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
class UserService {
    /**
     * Get user profile by ID
     */
    static getUserProfile(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            const user = yield prisma_1.default.user.findUnique({
                where: { id: userId },
                select: {
                    id: true,
                    email: true,
                    name: true,
                    phoneNumber: true,
                    city: true,
                    profilePhoto: true,
                    role: true,
                    isActive: true,
                    isVerified: true,
                    createdAt: true,
                    updatedAt: true,
                    provider: {
                        select: {
                            id: true,
                            profilePhoto: true,
                            bio: true,
                            skillLevel: true,
                            confidenceScore: true,
                        },
                    },
                    loyaltyWallet: {
                        select: {
                            id: true,
                            pointsBalance: true,
                        },
                    },
                },
            });
            if (!user) {
                throw new Error('User not found');
            }
            return user;
        });
    }
    /**
     * Update user profile
     */
    static updateUserProfile(userId, data) {
        return __awaiter(this, void 0, void 0, function* () {
            const user = yield prisma_1.default.user.update({
                where: { id: userId },
                data: Object.assign(Object.assign(Object.assign({}, (data.name && { name: data.name })), (data.phoneNumber && { phoneNumber: data.phoneNumber })), (data.city && { city: data.city })),
                select: {
                    id: true,
                    email: true,
                    name: true,
                    phoneNumber: true,
                    city: true,
                    role: true,
                    isActive: true,
                    updatedAt: true,
                },
            });
            return user;
        });
    }
    /**
     * Update profile photo (for all users)
     */
    static updateProfilePhoto(userId, photoUrl) {
        return __awaiter(this, void 0, void 0, function* () {
            const user = yield prisma_1.default.user.findUnique({
                where: { id: userId },
                include: { provider: true },
            });
            if (!user) {
                throw new Error('User not found');
            }
            // Update user profile photo (for all users)
            yield prisma_1.default.user.update({
                where: { id: userId },
                data: { profilePhoto: photoUrl },
            });
            // Also update provider profile photo if user is a provider
            if (user.role === 'PROVIDER' && user.provider) {
                yield prisma_1.default.provider.update({
                    where: { userId },
                    data: { profilePhoto: photoUrl },
                });
            }
            return { photoUrl };
        });
    }
    /**
     * Change user password
     */
    static changePassword(userId, currentPassword, newPassword) {
        return __awaiter(this, void 0, void 0, function* () {
            const user = yield prisma_1.default.user.findUnique({
                where: { id: userId },
            });
            if (!user) {
                throw new Error('User not found');
            }
            // Verify current password
            const isPasswordValid = yield bcryptjs_1.default.compare(currentPassword, user.passwordHash);
            if (!isPasswordValid) {
                throw new Error('Current password is incorrect');
            }
            // Hash new password
            const hashedPassword = yield bcryptjs_1.default.hash(newPassword, 10);
            // Update password
            yield prisma_1.default.user.update({
                where: { id: userId },
                data: { passwordHash: hashedPassword },
            });
            return true;
        });
    }
    /**
     * Deactivate user account
     */
    static deactivateAccount(userId) {
        return __awaiter(this, void 0, void 0, function* () {
            yield prisma_1.default.user.update({
                where: { id: userId },
                data: { isActive: false },
            });
            return true;
        });
    }
}
exports.UserService = UserService;
// Legacy export for backward compatibility
const updateService = (userId, userData) => __awaiter(void 0, void 0, void 0, function* () {
    const { name, phoneNumber, city } = userData;
    const { id } = userId;
    return UserService.updateUserProfile(id, {
        name,
        phoneNumber,
        city,
    });
});
exports.updateService = updateService;
//# sourceMappingURL=user.services.js.map