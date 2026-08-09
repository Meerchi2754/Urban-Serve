export declare const getAllCategories: () => Promise<({
    _count: {
        services: number;
    };
} & {
    name: string;
    id: number;
    isActive: boolean;
    createdAt: Date;
    slug: string;
    icon: string | null;
})[]>;
export declare const getCategoryById: (categoryId: number) => Promise<{
    services: ({
        provider: {
            user: {
                name: string;
                id: number;
                city: string | null;
            };
        } & {
            id: number;
            profilePhoto: string | null;
            createdAt: Date;
            updatedAt: Date;
            userId: number;
            bio: string | null;
            skillLevel: import(".prisma/client").$Enums.SkillLevel;
            totalServices: number;
            commissionRate: number;
            confidenceScore: number;
            expertise: string[];
            serviceAreas: string[];
            maxDistance: number | null;
            bankAccountNumber: string | null;
            bankIfscCode: string | null;
            bankAccountHolderName: string | null;
            bankName: string | null;
        };
    } & {
        id: number;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        title: string;
        description: string;
        categoryId: number;
        basePrice: number;
        images: string[];
        tags: string[];
        pricingNote: string | null;
        minBookingHours: number;
        providerId: number;
        isApproved: boolean;
        approvalStatus: import(".prisma/client").$Enums.ApprovalStatus;
        rejectionReason: string | null;
        availability: import("@prisma/client/runtime/client").JsonValue | null;
    })[];
} & {
    name: string;
    id: number;
    isActive: boolean;
    createdAt: Date;
    slug: string;
    icon: string | null;
}>;
export declare const createCategory: (data: {
    name: string;
    slug: string;
    icon?: string | null;
}) => Promise<{
    name: string;
    id: number;
    isActive: boolean;
    createdAt: Date;
    slug: string;
    icon: string | null;
}>;
export declare const getCategoryQuestions: (categorySlug: string) => Promise<{
    categoryId: number;
    categorySlug: string;
    categoryName: string;
    questions: any;
}>;
export declare const deleteCategory: (categoryId: number) => Promise<{
    message: string;
}>;
//# sourceMappingURL=category.services.d.ts.map