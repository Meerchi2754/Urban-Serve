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
exports.deleteCategoryQuestion = exports.updateCategoryQuestion = exports.addQuestionToCategory = exports.addCategoryWithQuestions = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
const addCategoryWithQuestions = (data) => __awaiter(void 0, void 0, void 0, function* () {
    // Check for duplicate name
    const existingByName = yield prisma_1.default.category.findFirst({
        where: {
            name: {
                equals: data.category.name,
                mode: 'insensitive',
            },
        },
    });
    if (existingByName) {
        throw new Error('Category with this name already exists');
    }
    // Check for duplicate slug
    const existingBySlug = yield prisma_1.default.category.findUnique({
        where: { slug: data.category.slug },
    });
    if (existingBySlug) {
        throw new Error('Category with this slug already exists');
    }
    // Use transaction to ensure data consistency
    const result = yield prisma_1.default.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
        // Create the category
        const category = yield tx.category.create({
            data: {
                name: data.category.name,
                slug: data.category.slug,
                icon: data.category.icon || null,
            },
        });
        const createdQuestions = [];
        // Create questions for each step
        const questionSteps = ['space', 'requirements', 'history', 'outcome'];
        for (const stepKey of questionSteps) {
            const questionData = data.questions[stepKey];
            if (questionData) {
                // Map step key to enum value
                const stepEnum = stepKey.toUpperCase();
                // Create the question
                const question = yield tx.categoryQuestion.create({
                    data: {
                        categoryId: category.id,
                        step: stepEnum,
                        type: questionData.type,
                        question: questionData.question,
                        order: 0, // Default order
                    },
                });
                // Create options if provided
                if (questionData.options && questionData.options.length > 0) {
                    yield tx.questionOption.createMany({
                        data: questionData.options.map((opt) => ({
                            questionId: question.id,
                            optionId: opt.optionId,
                            label: opt.label,
                            description: opt.description || null,
                            icon: opt.icon || null,
                            order: opt.order,
                        })),
                    });
                    // Fetch the question with options
                    const questionWithOptions = yield tx.categoryQuestion.findUnique({
                        where: { id: question.id },
                        include: {
                            options: {
                                orderBy: { order: 'asc' },
                            },
                        },
                    });
                    createdQuestions.push(questionWithOptions);
                }
                else {
                    createdQuestions.push(question);
                }
            }
        }
        return {
            category,
            questions: createdQuestions,
        };
    }));
    return result;
});
exports.addCategoryWithQuestions = addCategoryWithQuestions;
const addQuestionToCategory = (categoryId, data) => __awaiter(void 0, void 0, void 0, function* () {
    // Check if category exists
    const category = yield prisma_1.default.category.findUnique({
        where: { id: categoryId },
    });
    if (!category) {
        throw new Error('Category not found');
    }
    // Check if question for this step already exists
    const existingQuestion = yield prisma_1.default.categoryQuestion.findUnique({
        where: {
            categoryId_step: {
                categoryId,
                step: data.step,
            },
        },
    });
    if (existingQuestion) {
        throw new Error(`Question for step ${data.step} already exists for this category. Use update endpoint to modify it.`);
    }
    // Use transaction to ensure data consistency
    const result = yield prisma_1.default.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
        // Create the question
        const question = yield tx.categoryQuestion.create({
            data: {
                categoryId,
                step: data.step,
                type: data.type,
                question: data.question,
                order: 0,
            },
        });
        // Create options if provided
        if (data.options && data.options.length > 0) {
            yield tx.questionOption.createMany({
                data: data.options.map((opt) => ({
                    questionId: question.id,
                    optionId: opt.optionId,
                    label: opt.label,
                    description: opt.description || null,
                    icon: opt.icon || null,
                    order: opt.order,
                })),
            });
            // Fetch the question with options
            const questionWithOptions = yield tx.categoryQuestion.findUnique({
                where: { id: question.id },
                include: {
                    options: {
                        orderBy: { order: 'asc' },
                    },
                },
            });
            return questionWithOptions;
        }
        return question;
    }));
    return result;
});
exports.addQuestionToCategory = addQuestionToCategory;
const updateCategoryQuestion = (categoryId, step, data) => __awaiter(void 0, void 0, void 0, function* () {
    // Check if category exists
    const category = yield prisma_1.default.category.findUnique({
        where: { id: categoryId },
    });
    if (!category) {
        throw new Error('Category not found');
    }
    // Check if question exists
    const existingQuestion = yield prisma_1.default.categoryQuestion.findUnique({
        where: {
            categoryId_step: {
                categoryId,
                step,
            },
        },
    });
    if (!existingQuestion) {
        throw new Error(`Question for step ${step} not found for this category`);
    }
    // Use transaction to ensure data consistency
    const result = yield prisma_1.default.$transaction((tx) => __awaiter(void 0, void 0, void 0, function* () {
        // Update the question
        const question = yield tx.categoryQuestion.update({
            where: { id: existingQuestion.id },
            data: {
                type: data.type,
                question: data.question,
            },
        });
        // Delete existing options
        yield tx.questionOption.deleteMany({
            where: { questionId: question.id },
        });
        // Create new options if provided
        if (data.options && data.options.length > 0) {
            yield tx.questionOption.createMany({
                data: data.options.map((opt) => ({
                    questionId: question.id,
                    optionId: opt.optionId,
                    label: opt.label,
                    description: opt.description || null,
                    icon: opt.icon || null,
                    order: opt.order,
                })),
            });
            // Fetch the question with options
            const questionWithOptions = yield tx.categoryQuestion.findUnique({
                where: { id: question.id },
                include: {
                    options: {
                        orderBy: { order: 'asc' },
                    },
                },
            });
            return questionWithOptions;
        }
        return question;
    }));
    return result;
});
exports.updateCategoryQuestion = updateCategoryQuestion;
const deleteCategoryQuestion = (categoryId, step) => __awaiter(void 0, void 0, void 0, function* () {
    // Check if category exists
    const category = yield prisma_1.default.category.findUnique({
        where: { id: categoryId },
    });
    if (!category) {
        throw new Error('Category not found');
    }
    // Check if question exists
    const existingQuestion = yield prisma_1.default.categoryQuestion.findUnique({
        where: {
            categoryId_step: {
                categoryId,
                step,
            },
        },
    });
    if (!existingQuestion) {
        throw new Error(`Question for step ${step} not found for this category`);
    }
    // Delete the question (options will be cascade deleted)
    yield prisma_1.default.categoryQuestion.delete({
        where: { id: existingQuestion.id },
    });
});
exports.deleteCategoryQuestion = deleteCategoryQuestion;
//# sourceMappingURL=subadmin.services.js.map