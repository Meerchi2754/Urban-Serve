import { Router } from 'express';
import { UserController } from '../controller/user.controller';
import { protect } from '../middleware/middleware';

const userRouter = Router();

// Profile routes
userRouter.get('/profile', protect, UserController.getProfile);
userRouter.patch('/profile', protect, UserController.updateProfile);
userRouter.post('/profile/photo', protect, UserController.uploadProfilePhoto);
userRouter.delete('/profile/photo', protect, UserController.removeProfilePhoto);

// Password management
userRouter.post('/change-password', protect, UserController.changePassword);

// Account management
userRouter.post('/deactivate', protect, UserController.deactivateAccount);

// Legacy route for backward compatibility
userRouter.patch('/update', protect, UserController.updateProfile);

export default userRouter;
