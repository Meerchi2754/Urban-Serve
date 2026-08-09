"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const user_controller_1 = require("../controller/user.controller");
const middleware_1 = require("../middleware/middleware");
const userRouter = (0, express_1.Router)();
// Profile routes
userRouter.get('/profile', middleware_1.protect, user_controller_1.UserController.getProfile);
userRouter.patch('/profile', middleware_1.protect, user_controller_1.UserController.updateProfile);
userRouter.post('/profile/photo', middleware_1.protect, user_controller_1.UserController.uploadProfilePhoto);
userRouter.delete('/profile/photo', middleware_1.protect, user_controller_1.UserController.removeProfilePhoto);
// Password management
userRouter.post('/change-password', middleware_1.protect, user_controller_1.UserController.changePassword);
// Account management
userRouter.post('/deactivate', middleware_1.protect, user_controller_1.UserController.deactivateAccount);
// Legacy route for backward compatibility
userRouter.patch('/update', middleware_1.protect, user_controller_1.UserController.updateProfile);
exports.default = userRouter;
//# sourceMappingURL=user.routes.js.map