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
        createdAt: Date;
        slug: string;
        icon: string | null;
    };
    questions: any[];
}>;
export {};
//# sourceMappingURL=subadmin.services.d.ts.map