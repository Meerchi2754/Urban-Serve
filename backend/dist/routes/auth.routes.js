"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_controller_1 = require("../controller/auth.controller");
const middleware_1 = require("../middleware/middleware");
const router = (0, express_1.Router)();
// Public routes - temporarily without validation to test
router.post('/register', auth_controller_1.register);
router.post('/login', auth_controller_1.login);
router.post('/forgot-password', auth_controller_1.forgotPassword);
router.post('/refresh', auth_controller_1.refreshToken);
// Protected routes (require authentication)
router.post('/logout', middleware_1.protect, auth_controller_1.logout);
router.get('/me', middleware_1.protect, auth_controller_1.getMe);
router.patch('/profile', middleware_1.protect, auth_controller_1.updateProfile);
router.post('/change-password', middleware_1.protect, auth_controller_1.changeUserPassword);
exports.default = router;
//# sourceMappingURL=auth.routes.js.map