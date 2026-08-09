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
exports.updateUserProfile = exports.getUserProfile = exports.requestPasswordReset = exports.changePassword = exports.loginUser = exports.registerUser = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma_1 = __importDefault(require("../config/prisma"));
const jwt_util_1 = require("../utils/jwt.util");
const email_util_1 = require("../utils/email.util");
/**
 * Register a new user (Consumer or Provider)
 */
const registerUser = (data) => __awaiter(void 0, void 0, void 0, function* () {
    // Check if user already exists
    const existingUser = yield prisma_1.default.user.findUnique({
        where: { email: data.email },
    });
    if (existingUser) {
        throw new Error('User with this email already exists');
    }
    // Hash password
    const passwordHash = yield bcryptjs_1.default.hash(data.password, 10);
    // Create user with transaction
    const result = yield prisma_1.default.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
        // Create user
        const user = yield tx.user.create({
            data: {
                email: data.email,
                name: data.name,
                passwordHash,
                role: data.role,
                phoneNumber: data.phoneNumber || null,
                city: data.city || null,
                isActive: true,
                isVerified: false, // Email verification required
            },
        });
        // If provider, create provider profile
        if (data.role === 'PROVIDER') {
            yield tx.provider.create({
                data: {
                    userId: user.id,
                    bio: data.bio || '',
                    expertise: data.expertise || [],
                    serviceAreas: data.serviceAreas || [],
                    skillLevel: 'BRONZE',
                    commissionRate: 15.0, // Default Bronze rate
                },
            });
        }
        // If consumer, create loyalty wallet
        if (data.role === 'CONSUMER') {
            yield tx.loyaltyWallet.create({
                data: {
                    consumerId: user.id,
                    pointsBalance: 0,
                },
            });
        }
        return user;
    }));
    // Send welcome email
    try {
        yield (0, email_util_1.sendEmail)({
            to: result.email,
            subject: 'Welcome to Urban Rozgar!',
            html: email_util_1.emailTemplates.welcome(result.name),
        });
    }
    catch (error) {
        console.error('Failed to send welcome email:', error);
    }
    // Generate tokens
    const token = (0, jwt_util_1.generateToken)({
        userId: result.id,
        email: result.email,
        role: result.role,
    });
    const refreshToken = (0, jwt_util_1.generateRefreshToken)({
        userId: result.id,
        email: result.email,
        role: result.role,
    });
    return {
        user: {
            id: result.id,
            email: result.email,
            name: result.name,
            role: result.role,
            isVerified: result.isVerified,
            isActive: result.isActive,
            profilePhoto: result.profilePhoto,
        },
        token,
        refreshToken,
    };
});
exports.registerUser = registerUser;
/**
 * Login user (all roles use same endpoint)
 */
const loginUser = (email, password) => __awaiter(void 0, void 0, void 0, function* () {
    // Find user
    const user = yield prisma_1.default.user.findUnique({
        where: { email },
    });
    if (!user) {
        throw new Error('Invalid email or password');
    }
    // Check if account is active
    if (!user.isActive) {
        throw new Error('Your account has been deactivated. Please contact support.');
    }
    // Verify password
    const isPasswordValid = yield bcryptjs_1.default.compare(password, user.passwordHash);
    if (!isPasswordValid) {
        throw new Error('Invalid email or password');
    }
    // Update last login
    yield prisma_1.default.user.update({
        where: { id: user.id },
        data: { lastLogin: new Date() },
    });
    // Generate tokens
    const token = (0, jwt_util_1.generateToken)({
        userId: user.id,
        email: user.email,
        role: user.role,
    });
    const refreshToken = (0, jwt_util_1.generateRefreshToken)({
        userId: user.id,
        email: user.email,
        role: user.role,
    });
    return {
        user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            isVerified: user.isVerified,
            isActive: user.isActive,
            profilePhoto: user.profilePhoto,
        },
        token,
        refreshToken,
    };
});
exports.loginUser = loginUser;
/**
 * Change user password
 */
const changePassword = (userId, currentPassword, newPassword) => __awaiter(void 0, void 0, void 0, function* () {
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
    const newPasswordHash = yield bcryptjs_1.default.hash(newPassword, 10);
    // Update password
    yield prisma_1.default.user.update({
        where: { id: userId },
        data: { passwordHash: newPasswordHash },
    });
});
exports.changePassword = changePassword;
/**
 * Request password reset (sends email with reset link)
 */
const requestPasswordReset = (email) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield prisma_1.default.user.findUnique({
        where: { email },
    });
    if (!user) {
        // Don't reveal if user exists
        return;
    }
    // Generate reset token (in production, store this in DB with expiry)
    const resetToken = (0, jwt_util_1.generateToken)({
        userId: user.id,
        email: user.email,
        role: user.role,
    });
    // Send reset email
    const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
    try {
        yield (0, email_util_1.sendEmail)({
            to: user.email,
            subject: 'Password Reset Request',
            html: `
        <h1>Password Reset Request</h1>
        <p>Hi ${user.name},</p>
        <p>You requested to reset your password. Click the link below to reset it:</p>
        <a href="${resetLink}">Reset Password</a>
        <p>This link will expire in 1 hour.</p>
        <p>If you didn't request this, please ignore this email.</p>
      `,
        });
    }
    catch (error) {
        console.error('Failed to send reset email:', error);
        throw new Error('Failed to send password reset email');
    }
});
exports.requestPasswordReset = requestPasswordReset;
/**
 * Get user profile by ID
 */
const getUserProfile = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield prisma_1.default.user.findUnique({
        where: { id: userId },
        select: {
            id: true,
            email: true,
            name: true,
            role: true,
            phoneNumber: true,
            city: true,
            profilePhoto: true,
            isActive: true,
            isVerified: true,
            createdAt: true,
            lastLogin: true,
            provider: {
                select: {
                    id: true,
                    bio: true,
                    profilePhoto: true,
                    skillLevel: true,
                    totalServices: true,
                    confidenceScore: true,
                    expertise: true,
                    serviceAreas: true,
                },
            },
            loyaltyWallet: {
                select: {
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
exports.getUserProfile = getUserProfile;
/**
 * Update user profile
 */
const updateUserProfile = (userId, data) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield prisma_1.default.user.findUnique({
        where: { id: userId },
        include: { provider: true },
    });
    if (!user) {
        throw new Error('User not found');
    }
    // Build update data object only with provided fields
    const userUpdateData = {};
    if (data.name !== undefined)
        userUpdateData.name = data.name;
    if (data.phoneNumber !== undefined)
        userUpdateData.phoneNumber = data.phoneNumber;
    if (data.city !== undefined)
        userUpdateData.city = data.city;
    // Update user basic info only if there are fields to update
    const updatedUser = Object.keys(userUpdateData).length > 0
        ? yield prisma_1.default.user.update({
            where: { id: userId },
            data: userUpdateData,
        })
        : user;
    // If provider, update provider-specific fields
    if (user.provider) {
        const providerUpdateData = {};
        if (data.bio !== undefined)
            providerUpdateData.bio = data.bio;
        if (data.expertise !== undefined)
            providerUpdateData.expertise = data.expertise;
        if (data.serviceAreas !== undefined)
            providerUpdateData.serviceAreas = data.serviceAreas;
        if (Object.keys(providerUpdateData).length > 0) {
            yield prisma_1.default.provider.update({
                where: { userId: userId },
                data: providerUpdateData,
            });
        }
    }
    return updatedUser;
});
exports.updateUserProfile = updateUserProfile;
//# sourceMappingURL=auth.service.js.map