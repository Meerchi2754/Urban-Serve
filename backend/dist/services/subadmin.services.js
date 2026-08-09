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
exports.addCategoryWithQuestions = void 0;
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
//# sourceMappingURL=subadmin.services.js.map