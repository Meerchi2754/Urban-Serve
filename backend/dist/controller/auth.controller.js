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
exports.refreshToken = exports.forgotPassword = exports.changeUserPassword = exports.updateProfile = exports.getMe = exports.logout = exports.login = exports.register = void 0;
const auth_service_1 = require("../services/auth.service");
/**
 * Register new user (Consumer or Provider)
 * POST /api/auth/register
 */
const register = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.body || Object.keys(req.body).length === 0) {
            res.status(400).json({
                success: false,
                message: 'Request body is empty. Make sure Content-Type is application/json',
            });
            return;
        }
        const result = yield (0, auth_service_1.registerUser)(req.body);
        // Set refresh token in httpOnly cookie
        res.cookie('refreshToken', result.refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
        });
        res.status(201).json({
            success: true,
            message: 'Registration successful! Please check your email to verify your account.',
            data: {
                user: result.user,
                token: result.token,
            },
        });
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error.message || 'Registration failed',
        });
    }
});
exports.register = register;
/**
 * Login user (all roles)
 * POST /api/auth/login
 */
const login = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            res.status(400).json({
                success: false,
                message: 'Email and password are required',
            });
            return;
        }
        const result = yield (0, auth_service_1.loginUser)(email, password);
        // Set refresh token in httpOnly cookie
        res.cookie('refreshToken', result.refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
        });
        // Also set access token in cookie for convenience
        res.cookie('token', result.token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        });
        res.status(200).json({
            success: true,
            message: 'Login successful',
            data: {
                user: result.user,
                token: result.token,
            },
        });
    }
    catch (error) {
        res.status(401).json({
            success: false,
            message: error.message || 'Login failed',
        });
    }
});
exports.login = login;
/**
 * Logout user
 * POST /api/auth/logout
 */
const logout = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Clear cookies
        res.clearCookie('token');
        res.clearCookie('refreshToken');
        res.status(200).json({
            success: true,
            message: 'Logout successful',
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Logout failed',
        });
    }
});
exports.logout = logout;
/**
 * Get current user profile
 * GET /api/auth/me
 */
const getMe = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Not authenticated',
            });
            return;
        }
        const profile = yield (0, auth_service_1.getUserProfile)(req.user.userId);
        res.status(200).json({
            success: true,
            data: profile,
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch profile',
        });
    }
});
exports.getMe = getMe;
/**
 * Update user profile
 * PATCH /api/auth/profile
 */
const updateProfile = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Not authenticated',
            });
            return;
        }
        const updatedUser = yield (0, auth_service_1.updateUserProfile)(req.user.userId, req.body);
        res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            data: updatedUser,
        });
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error.message || 'Failed to update profile',
        });
    }
});
exports.updateProfile = updateProfile;
/**
 * Change password
 * POST /api/auth/change-password
 */
const changeUserPassword = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Not authenticated',
            });
            return;
        }
        const { currentPassword, newPassword } = req.body;
        if (!currentPassword || !newPassword) {
            res.status(400).json({
                success: false,
                message: 'Current password and new password are required',
            });
            return;
        }
        if (newPassword.length < 6) {
            res.status(400).json({
                success: false,
                message: 'New password must be at least 6 characters',
            });
            return;
        }
        yield (0, auth_service_1.changePassword)(req.user.userId, currentPassword, newPassword);
        res.status(200).json({
            success: true,
            message: 'Password changed successfully',
        });
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error.message || 'Failed to change password',
        });
    }
});
exports.changeUserPassword = changeUserPassword;
/**
 * Request password reset
 * POST /api/auth/forgot-password
 */
const forgotPassword = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { email } = req.body;
        if (!email) {
            res.status(400).json({
                success: false,
                message: 'Email is required',
            });
            return;
        }
        yield (0, auth_service_1.requestPasswordReset)(email);
        res.status(200).json({
            success: true,
            message: 'If an account exists with this email, a password reset link has been sent.',
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to process password reset request',
        });
    }
});
exports.forgotPassword = forgotPassword;
/**
 * Refresh access token
 * POST /api/auth/refresh
 */
const refreshToken = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const refreshToken = (_a = req.cookies) === null || _a === void 0 ? void 0 : _a.refreshToken;
        if (!refreshToken) {
            res.status(401).json({
                success: false,
                message: 'Refresh token not found',
            });
            return;
        }
        // Verify refresh token (reusing the same JWT util)
        const { verifyToken } = require('../utils/jwt.util');
        const decoded = verifyToken(refreshToken);
        // Generate new access token
        const { generateToken } = require('../utils/jwt.util');
        const newToken = generateToken({
            userId: decoded.userId,
            email: decoded.email,
            role: decoded.role,
        });
        // Set new token in cookie
        res.cookie('token', newToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        });
        res.status(200).json({
            success: true,
            message: 'Token refreshed successfully',
            data: {
                token: newToken,
            },
        });
    }
    catch (error) {
        res.status(401).json({
            success: false,
            message: 'Invalid or expired refresh token',
        });
    }
});
exports.refreshToken = refreshToken;
//# sourceMappingURL=auth.controller.js.map