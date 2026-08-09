interface CreateServiceInput {
    title: string;
    description: string;
    categoryId: number;
    basePrice: number;
    images?: string[];
    tags?: string[];
    pricingNote?: string;
    minBookingHours?: number;
}
interface UpdateServiceInput {
    title?: string;
    description?: string;
    categoryId?: number;
    basePrice?: number;
    images?: string[];
    tags?: string[];
    pricingNote?: string;
    minBookingHours?: number;
}
export declare const createService: (providerId: number, data: CreateServiceInput) => Promise<{
    provider: {
        user: {
            name: string;
            id: number;
            email: string;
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
    category: {
        name: string;
        id: number;
        isActive: boolean;
        createdAt: Date;
        slug: string;
        icon: string | null;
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
}>;
export declare const getServices: (filters?: {
    categoryId?: number;
    providerId?: number;
    isApproved?: boolean;
    search?: string;
    minPrice?: number;
    maxPrice?: number;
}) => Promise<({
    provider: {
        user: {
            name: string;
            id: number;
            email: string;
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
    category: {
        name: string;
        id: number;
        isActive: boolean;
        createdAt: Date;
        slug: string;
        icon: string | null;
    };
    _count: {
        bookings: number;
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
})[]>;
export declare const getServiceById: (serviceId: number) => Promise<{
    provider: {
        user: {
            name: string;
            id: number;
            email: string;
            phoneNumber: string | null;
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
    category: {
        name: string;
        id: number;
        isActive: boolean;
        createdAt: Date;
        slug: string;
        icon: string | null;
    };
    _count: {
        bookings: number;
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
}>;
export declare const updateService: (serviceId: number, providerId: number, data: UpdateServiceInput) => Promise<{
    provider: {
        user: {
            name: string;
            id: number;
            email: string;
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
    category: {
        name: string;
        id: number;
        isActive: boolean;
        createdAt: Date;
        slug: string;
        icon: string | null;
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
}>;
export declare const deleteService: (serviceId: number, providerId: number) => Promise<{
    message: string;
}>;
export declare const approveService: (serviceId: number, adminId: number) => Promise<{
    provider: {
        user: {
            name: string;
            id: number;
            email: string;
            passwordHash: string;
            role: import(".prisma/client").$Enums.Role;
            phoneNumber: string | null;
            city: string | null;
            profilePhoto: string | null;
            isActive: boolean;
            isVerified: boolean;
            createdAt: Date;
            updatedAt: Date;
            lastLogin: Date | null;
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
    category: {
        name: string;
        id: number;
        isActive: boolean;
        createdAt: Date;
        slug: string;
        icon: string | null;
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
}>;
export declare const rejectService: (serviceId: number, reason: string) => Promise<{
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
}>;
export declare const toggleServiceStatus: (serviceId: number, providerId: number) => Promise<{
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
}>;
export declare const adminToggleServiceVisibility: (serviceId: number) => Promise<{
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
}>;
export {};
//# sourceMappingURL=service.services.d.ts.map