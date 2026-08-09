"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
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
exports.deleteCategory = exports.getCategoryQuestions = exports.createCategory = exports.getCategoryById = exports.getAllCategories = void 0;
const categoryService = __importStar(require("../services/category.services"));
const getAllCategories = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const categories = yield categoryService.getAllCategories();
        res.status(200).json({
            success: true,
            count: categories.length,
            data: categories,
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch categories',
        });
    }
});
exports.getAllCategories = getAllCategories;
const getCategoryById = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        if (!id || Array.isArray(id)) {
            return res.status(400).json({
                success: false,
                message: 'Valid Category ID is required',
            });
        }
        const category = yield categoryService.getCategoryById(parseInt(id));
        res.status(200).json({
            success: true,
            data: category,
        });
    }
    catch (error) {
        res.status(404).json({
            success: false,
            message: error.message || 'Category not found',
        });
    }
});
exports.getCategoryById = getCategoryById;
const createCategory = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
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
        const category = yield categoryService.createCategory({
            name: name.trim(),
            slug: slug.trim().toLowerCase(),
            icon: (icon === null || icon === void 0 ? void 0 : icon.trim()) || null,
        });
        res.status(201).json({
            success: true,
            message: 'Category created successfully',
            data: category,
        });
    }
    catch (error) {
        const statusCode = error.message.includes('already exists') ? 409 : 500;
        res.status(statusCode).json({
            success: false,
            message: error.message || 'Failed to create category',
        });
    }
});
exports.createCategory = createCategory;
const getCategoryQuestions = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { slug } = req.params;
        if (!slug || Array.isArray(slug)) {
            return res.status(400).json({
                success: false,
                message: 'Valid category slug is required',
            });
        }
        const questions = yield categoryService.getCategoryQuestions(slug);
        res.status(200).json({
            success: true,
            data: questions,
        });
    }
    catch (error) {
        const statusCode = error.message === 'Category not found' ? 404 : 500;
        res.status(statusCode).json({
            success: false,
            message: error.message || 'Failed to fetch category questions',
        });
    }
});
exports.getCategoryQuestions = getCategoryQuestions;
const deleteCategory = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        if (!id || Array.isArray(id)) {
            return res.status(400).json({
                success: false,
                message: 'Valid Category ID is required',
            });
        }
        const result = yield categoryService.deleteCategory(parseInt(id));
        res.status(200).json({
            success: true,
            message: result.message,
        });
    }
    catch (error) {
        const statusCode = error.message === 'Category not found' ? 404 :
            error.message.includes('Cannot delete') ? 400 : 500;
        res.status(statusCode).json({
            success: false,
            message: error.message || 'Failed to delete category',
        });
    }
});
exports.deleteCategory = deleteCategory;
//# sourceMappingURL=category.controller.js.map