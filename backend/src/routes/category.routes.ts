import { Router } from 'express';
import * as categoryController from '../controller/category.controller';
import { protect, authorize } from '../middleware/middleware';

const router = Router();

// Public routes
router.get('/', categoryController.getAllCategories);
router.get('/:id', categoryController.getCategoryById);
router.get('/:slug/questions', categoryController.getCategoryQuestions);

// Protected routes - Sub-admin and Admin only
router.post('/', protect, categoryController.createCategory);
router.delete('/:id', protect, authorize('SUB_ADMIN', 'ADMIN'), categoryController.deleteCategory);

export default router;
