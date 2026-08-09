import { Router } from 'express';
import { protect, authorize } from '../middleware/middleware';
import {
  addCategoryWithQuestions,
  addQuestionToCategory,
  updateCategoryQuestion,
  deleteCategoryQuestion,
} from '../controller/subadmin.controller';
import { getDisputes, resolveDisputeController } from '../controller/admin.controller';

const router = Router();

/**
 * Sub-Admin Routes
 * All routes require authentication and sub-admin or admin role
 */

// Category Management with Questions
router.post('/categories/with-questions', protect, authorize('SUB_ADMIN', 'ADMIN'), addCategoryWithQuestions);

// Individual Question Management
router.post('/categories/:categoryId/questions', protect, authorize('SUB_ADMIN', 'ADMIN'), addQuestionToCategory);
router.put('/categories/:categoryId/questions/:step', protect, authorize('SUB_ADMIN', 'ADMIN'), updateCategoryQuestion);
router.delete('/categories/:categoryId/questions/:step', protect, authorize('SUB_ADMIN', 'ADMIN'), deleteCategoryQuestion);

// Dispute Management
router.get('/disputes', protect, authorize('SUB_ADMIN', 'ADMIN'), getDisputes);
router.post('/disputes/:id/resolve', protect, authorize('SUB_ADMIN', 'ADMIN'), resolveDisputeController);

export default router;