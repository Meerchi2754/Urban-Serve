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
exports.deleteCategory = exports.getCategoryQuestions = exports.createCategory = exports.getCategoryById = exports.getAllCategories = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
const getAllCategories = () => __awaiter(void 0, void 0, void 0, function* () {
    const categories = yield prisma_1.default.category.findMany({
        include: {
            _count: {
                select: {
                    services: true,
                },
            },
        },
        orderBy: {
            name: 'asc',
        },
    });
    return categories;
});
exports.getAllCategories = getAllCategories;
const getCategoryById = (categoryId) => __awaiter(void 0, void 0, void 0, function* () {
    const category = yield prisma_1.default.category.findUnique({
        where: { id: categoryId },
        include: {
            services: {
                where: {
                    isApproved: true,
                    isActive: true,
                },
                include: {
                    provider: {
                        include: {
                            user: {
                                select: {
                                    id: true,
                                    name: true,
                                    city: true,
                                },
                            },
                        },
                    },
                },
            },
        },
    });
    if (!category) {
        throw new Error('Category not found');
    }
    return category;
});
exports.getCategoryById = getCategoryById;
const createCategory = (data) => __awaiter(void 0, void 0, void 0, function* () {
    // Check for duplicate name
    const existingByName = yield prisma_1.default.category.findFirst({
        where: {
            name: {
                equals: data.name,
                mode: 'insensitive',
            },
        },
    });
    if (existingByName) {
        throw new Error('Category with this name already exists');
    }
    // Check for duplicate slug
    const existingBySlug = yield prisma_1.default.category.findUnique({
        where: { slug: data.slug },
    });
    if (existingBySlug) {
        throw new Error('Category with this slug already exists');
    }
    // Create the category
    const category = yield prisma_1.default.category.create({
        data: {
            name: data.name,
            slug: data.slug,
            icon: data.icon || null,
        },
    });
    return category;
});
exports.createCategory = createCategory;
const getCategoryQuestions = (categorySlug) => __awaiter(void 0, void 0, void 0, function* () {
    // Find the category
    const category = yield prisma_1.default.category.findUnique({
        where: { slug: categorySlug },
    });
    if (!category) {
        throw new Error('Category not found');
    }
    // Get all questions for this category
    const questions = yield prisma_1.default.categoryQuestion.findMany({
        where: {
            categoryId: category.id,
            isActive: true,
        },
        include: {
            options: {
                orderBy: { order: 'asc' },
            },
        },
        orderBy: { order: 'asc' },
    });
    // Transform to the expected format
    const questionsByStep = {
        space: null,
        requirements: null,
        history: null,
        outcome: null,
    };
    questions.forEach((q) => {
        const stepKey = q.step.toLowerCase();
        questionsByStep[stepKey] = {
            id: q.id,
            step: q.step,
            type: q.type,
            question: q.question,
            options: q.options.map((opt) => ({
                id: opt.id,
                optionId: opt.optionId,
                label: opt.label,
                description: opt.description,
                icon: opt.icon,
            })),
        };
    });
    return {
        categoryId: category.id,
        categorySlug: category.slug,
        categoryName: category.name,
        questions: questionsByStep,
    };
});
exports.getCategoryQuestions = getCategoryQuestions;
const deleteCategory = (categoryId) => __awaiter(void 0, void 0, void 0, function* () {
    // Check if category exists
    const category = yield prisma_1.default.category.findUnique({
        where: { id: categoryId },
        include: {
            _count: {
                select: {
                    services: true,
                },
            },
        },
    });
    if (!category) {
        throw new Error('Category not found');
    }
    // Check if category has services
    if (category._count.services > 0) {
        throw new Error(`Cannot delete category with ${category._count.services} associated service(s)`);
    }
    // Delete category (cascade will handle related questions and options)
    yield prisma_1.default.category.delete({
        where: { id: categoryId },
    });
    return { message: 'Category deleted successfully' };
});
exports.deleteCategory = deleteCategory;
//# sourceMappingURL=category.services.js.map