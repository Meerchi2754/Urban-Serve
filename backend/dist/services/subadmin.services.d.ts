interface QuestionOption {
    optionId: string;
    label: string;
    description?: string | null;
    icon?: string | null;
    order: number;
}
interface QuestionData {
    step: 'SPACE' | 'REQUIREMENTS' | 'HISTORY' | 'OUTCOME';
    type: 'SINGLE_CHOICE' | 'MULTI_CHOICE' | 'TEXT';
    question: string;
    options?: QuestionOption[];
}
interface CategoryData {
    name: string;
    slug: string;
    icon?: string | null;
}
interface AddCategoryWithQuestionsData {
    category: CategoryData;
    questions: {
        space?: QuestionData;
        requirements?: QuestionData;
        history?: QuestionData;
        outcome?: QuestionData;
    };
}
export declare const addCategoryWithQuestions: (data: AddCategoryWithQuestionsData) => Promise<{
    category: {
        name: string;
        id: number;
        isActive: boolean;
        createdAt: Date;
        slug: string;
        icon: string | null;
    };
    questions: any[];
}>;
export declare const addQuestionToCategory: (categoryId: number, data: QuestionData) => Promise<{
    id: number;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    type: import(".prisma/client").$Enums.QuestionType;
    categoryId: number;
    step: import(".prisma/client").$Enums.QuestionStep;
    question: string;
    order: number;
} | null>;
export declare const updateCategoryQuestion: (categoryId: number, step: "SPACE" | "REQUIREMENTS" | "HISTORY" | "OUTCOME", data: {
    type: "SINGLE_CHOICE" | "MULTI_CHOICE" | "TEXT";
    question: string;
    options?: QuestionOption[];
}) => Promise<{
    id: number;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    type: import(".prisma/client").$Enums.QuestionType;
    categoryId: number;
    step: import(".prisma/client").$Enums.QuestionStep;
    question: string;
    order: number;
} | null>;
export declare const deleteCategoryQuestion: (categoryId: number, step: "SPACE" | "REQUIREMENTS" | "HISTORY" | "OUTCOME") => Promise<void>;
export {};
//# sourceMappingURL=subadmin.services.d.ts.map