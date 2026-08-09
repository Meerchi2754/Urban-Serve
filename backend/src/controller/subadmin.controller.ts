import { Request, Response } from 'express';
import * as subadminService from '../services/subadmin.services';

export const addCategoryWithQuestions = async (req: Request, res: Response) => {
  try {
    const { category, questions } = req.body;

    // Validation
    if (!category || !category.name || !category.slug) {
      return res.status(400).json({
        success: false,
        message: 'Category name and slug are required',
      });
    }

    if (!questions || typeof questions !== 'object') {
      return res.status(400).json({
        success: false,
        message: 'Questions object is required',
      });
    }

    // Validate slug format (lowercase, alphanumeric, hyphens only)
    const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
    if (!slugRegex.test(category.slug)) {
      return res.status(400).json({
        success: false,
        message: 'Slug must be lowercase, alphanumeric, and can contain hyphens',
      });
    }

    const result = await subadminService.addCategoryWithQuestions({
      category: {
        name: category.name.trim(),
        slug: category.slug.trim().toLowerCase(),
        icon: category.icon?.trim() || null,
      },
      questions,
    });

    res.status(201).json({
      success: true,
      message: 'Category and questions created successfully',
      data: result,
    });
  } catch (error: any) {
    const statusCode = error.message.includes('already exists') ? 409 : 500;
    res.status(statusCode).json({
      success: false,
      message: error.message || 'Failed to create category with questions',
    });
  }
};

export const addQuestionToCategory = async (req: Request, res: Response) => {
  try {
    const categoryId = Array.isArray(req.params.categoryId) ? req.params.categoryId[0] : req.params.categoryId;
    const { step, type, question, options } = req.body;

    // Validation
    if (!categoryId || isNaN(parseInt(categoryId))) {
      return res.status(400).json({
        success: false,
        message: 'Valid category ID is required',
      });
    }

    if (!step || !type || !question) {
      return res.status(400).json({
        success: false,
        message: 'Step, type, and question are required',
      });
    }

    // Validate step
    const validSteps = ['SPACE', 'REQUIREMENTS', 'HISTORY', 'OUTCOME'];
    if (!validSteps.includes(step)) {
      return res.status(400).json({
        success: false,
        message: 'Step must be one of: SPACE, REQUIREMENTS, HISTORY, OUTCOME',
      });
    }

    // Validate type
    const validTypes = ['SINGLE_CHOICE', 'MULTI_CHOICE', 'TEXT'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: 'Type must be one of: SINGLE_CHOICE, MULTI_CHOICE, TEXT',
      });
    }

    // Validate options for choice types
    if ((type === 'SINGLE_CHOICE' || type === 'MULTI_CHOICE') && (!options || !Array.isArray(options) || options.length === 0)) {
      return res.status(400).json({
        success: false,
        message: 'Options are required for SINGLE_CHOICE and MULTI_CHOICE question types',
      });
    }

    const result = await subadminService.addQuestionToCategory(parseInt(categoryId), {
      step: step as 'SPACE' | 'REQUIREMENTS' | 'HISTORY' | 'OUTCOME',
      type: type as 'SINGLE_CHOICE' | 'MULTI_CHOICE' | 'TEXT',
      question: question.trim(),
      options: options || [],
    });

    res.status(201).json({
      success: true,
      message: 'Question added successfully',
      data: result,
    });
  } catch (error: any) {
    const statusCode = error.message === 'Category not found' ? 404 : 
                       error.message.includes('already exists') ? 409 : 500;
    res.status(statusCode).json({
      success: false,
      message: error.message || 'Failed to add question to category',
    });
  }
};

export const updateCategoryQuestion = async (req: Request, res: Response) => {
  try {
    const categoryId = Array.isArray(req.params.categoryId) ? req.params.categoryId[0] : req.params.categoryId;
    const step = Array.isArray(req.params.step) ? req.params.step[0] : req.params.step;
    const { type, question, options } = req.body;

    // Validation
    if (!categoryId || isNaN(parseInt(categoryId))) {
      return res.status(400).json({
        success: false,
        message: 'Valid category ID is required',
      });
    }

    if (!step) {
      return res.status(400).json({
        success: false,
        message: 'Step is required',
      });
    }

    // Validate step
    const validSteps = ['SPACE', 'REQUIREMENTS', 'HISTORY', 'OUTCOME'];
    if (!validSteps.includes(step.toUpperCase())) {
      return res.status(400).json({
        success: false,
        message: 'Step must be one of: SPACE, REQUIREMENTS, HISTORY, OUTCOME',
      });
    }

    if (!type || !question) {
      return res.status(400).json({
        success: false,
        message: 'Type and question are required',
      });
    }

    // Validate type
    const validTypes = ['SINGLE_CHOICE', 'MULTI_CHOICE', 'TEXT'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: 'Type must be one of: SINGLE_CHOICE, MULTI_CHOICE, TEXT',
      });
    }

    const result = await subadminService.updateCategoryQuestion(
      parseInt(categoryId),
      step.toUpperCase() as 'SPACE' | 'REQUIREMENTS' | 'HISTORY' | 'OUTCOME',
      {
        type: type as 'SINGLE_CHOICE' | 'MULTI_CHOICE' | 'TEXT',
        question: question.trim(),
        options: options || [],
      }
    );

    res.status(200).json({
      success: true,
      message: 'Question updated successfully',
      data: result,
    });
  } catch (error: any) {
    const statusCode = error.message.includes('not found') ? 404 : 500;
    res.status(statusCode).json({
      success: false,
      message: error.message || 'Failed to update question',
    });
  }
};

export const deleteCategoryQuestion = async (req: Request, res: Response) => {
  try {
    const categoryId = Array.isArray(req.params.categoryId) ? req.params.categoryId[0] : req.params.categoryId;
    const step = Array.isArray(req.params.step) ? req.params.step[0] : req.params.step;

    // Validation
    if (!categoryId || isNaN(parseInt(categoryId))) {
      return res.status(400).json({
        success: false,
        message: 'Valid category ID is required',
      });
    }

    if (!step) {
      return res.status(400).json({
        success: false,
        message: 'Step is required',
      });
    }

    // Validate step
    const validSteps = ['SPACE', 'REQUIREMENTS', 'HISTORY', 'OUTCOME'];
    if (!validSteps.includes(step.toUpperCase())) {
      return res.status(400).json({
        success: false,
        message: 'Step must be one of: SPACE, REQUIREMENTS, HISTORY, OUTCOME',
      });
    }

    await subadminService.deleteCategoryQuestion(
      parseInt(categoryId),
      step.toUpperCase() as 'SPACE' | 'REQUIREMENTS' | 'HISTORY' | 'OUTCOME'
    );

    res.status(200).json({
      success: true,
      message: 'Question deleted successfully',
    });
  } catch (error: any) {
    const statusCode = error.message.includes('not found') ? 404 : 500;
    res.status(statusCode).json({
      success: false,
      message: error.message || 'Failed to delete question',
    });
  }
};