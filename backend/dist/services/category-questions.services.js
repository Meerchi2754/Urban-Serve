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
exports.createCategoryQuestion = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
const createCategoryQuestion = (categoryId, data) => __awaiter(void 0, void 0, void 0, function* () {
    // Check if category exists
    const category = yield prisma_1.default.category.findUnique({
        where: { id: categoryId },
    });
    if (!category) {
        throw new Error('Category not found');
    }
    // Create or update the question
    const question = yield prisma_1.default.categoryQuestion.upsert({
        where: {
            categoryId_step: {
                categoryId,
                step: data.step,
            },
        },
        update: {
            type: data.type,
            question: data.question,
        },
        create: {
            categoryId,
            step: data.step,
            type: data.type,
            question: data.question,
        },
    });
    // Delete existing options
    yield prisma_1.default.questionOption.deleteMany({
        where: { questionId: question.id },
    });
    // Create new options
    if (data.options && data.options.length > 0) {
        yield prisma_1.default.questionOption.createMany({
            data: data.options.map((opt) => ({
                questionId: question.id,
                optionId: opt.optionId,
                label: opt.label,
                description: opt.description || null,
                icon: opt.icon || null,
                order: opt.order,
            })),
        });
    }
    // Return the question with options
    return prisma_1.default.categoryQuestion.findUnique({
        where: { id: question.id },
        include: {
            options: {
                orderBy: { order: 'asc' },
            },
        },
    });
});
exports.createCategoryQuestion = createCategoryQuestion;
//# sourceMappingURL=category-questions.services.js.map