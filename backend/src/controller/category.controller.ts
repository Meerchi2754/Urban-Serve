import { Request, Response } from 'express';
import * as categoryService from '../services/category.services';

export const getAllCategories = async (req: Request, res: Response) => {
  try {
    const categories = await categoryService.getAllCategories();

    res.status(200).json({
      success: true,
      count: categories.length,
      data: categories,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch categories',
    });
  }
};

export const getCategoryById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!id || Array.isArray(id)) {
      return res.status(400).json({
        success: false,
        message: 'Valid Category ID is required',
      });
    }
    const category = await categoryService.getCategoryById(parseInt(id));

    res.status(200).json({
      success: true,
      data: category,
    });
  } catch (error: any) {
    res.status(404).json({
      success: false,
      message: error.message || 'Category not found',
    });
  }
};


export const createCategory = async (req: Request, res: Response) => {
  try {
    const { name, slug, icon } = req.body;

    // Validation
    if (!name || !slug) {
      return res.status(400).json({
        success: false,
        message: 'Name and slug are required',
      });
    }

    // Validate slug format (lowercase, alphanumeric, hyphens only)
    const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
    if (!slugRegex.test(slug)) {
      return res.status(400).json({
        success: false,
        message: 'Slug must be lowercase, alphanumeric, and can contain hyphens',
      });
    }

    const category = await categoryService.createCategory({
      name: name.trim(),
      slug: slug.trim().toLowerCase(),
      icon: icon?.trim() || null,
    });

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: category,
    });
  } catch (error: any) {
    const statusCode = error.message.includes('already exists') ? 409 : 500;
    res.status(statusCode).json({
      success: false,
      message: error.message || 'Failed to create category',
    });
  }
};


export const getCategoryQuestions = async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;

    if (!slug || Array.isArray(slug)) {
      return res.status(400).json({
        success: false,
        message: 'Valid category slug is required',
      });
    }

    const questions = await categoryService.getCategoryQuestions(slug);

    res.status(200).json({
      success: true,
      data: questions,
    });
  } catch (error: any) {
    const statusCode = error.message === 'Category not found' ? 404 : 500;
    res.status(statusCode).json({
      success: false,
      message: error.message || 'Failed to fetch category questions',
    });
  }
};


export const deleteCategory = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!id || Array.isArray(id)) {
      return res.status(400).json({
        success: false,
        message: 'Valid Category ID is required',
      });
    }

    const result = await categoryService.deleteCategory(parseInt(id));

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error: any) {
    const statusCode = error.message === 'Category not found' ? 404 : 
                       error.message.includes('Cannot delete') ? 400 : 500;
    res.status(statusCode).json({
      success: false,
      message: error.message || 'Failed to delete category',
    });
  }
};
