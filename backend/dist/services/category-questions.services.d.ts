interface CreateQuestionData {
    step: 'SPACE' | 'REQUIREMENTS' | 'HISTORY' | 'OUTCOME';
    type: 'SINGLE_CHOICE' | 'MULTI_CHOICE' | 'TEXT';
    question: string;
    options: Array<{
        optionId: string;
        label: string;
        description?: string | null;
        icon?: string | null;
        order: number;
    }>;
}
export declare const createCategoryQuestion: (categoryId: number, data: CreateQuestionData) => Promise<({
    options: {
        id: number;
        createdAt: Date;
        description: string | null;
        icon: string | null;
        order: number;
        questionId: number;
        optionId: string;
        label: string;
    }[];
} & {
    id: number;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    type: import(".prisma/client").$Enums.QuestionType;
    categoryId: number;
    step: import(".prisma/client").$Enums.QuestionStep;
    question: string;
    order: number;
}) | null>;
export {};
//# sourceMappingURL=category-questions.services.d.ts.map