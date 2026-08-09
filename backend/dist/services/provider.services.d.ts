export declare const updateProvider: (userId: any, userData: any) => Promise<({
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
} | {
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
})[]>;
export declare const initalsizeProviderDetail: (userId: number) => Promise<{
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
}>;
export declare const createService: (userId: number, serviceData: any) => Promise<{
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
export declare const getProviderDetailId: (userId: number) => Promise<{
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
} | null>;
/**
 * Get provider earnings summary
 */
export declare const getProviderEarningsSummary: (userId: number) => Promise<{
    totalEarnings: number;
    availableBalance: number;
    pendingWithdrawals: number;
    thisMonthEarnings: number;
    lastMonthEarnings: number;
}>;
/**
 * Get provider transaction history
 */
export declare const getProviderTransactions: (userId: number, page?: number, limit?: number, type?: string) => Promise<{
    transactions: {
        id: number;
        type: string;
        amount: number;
        status: string;
        description: string;
        createdAt: Date;
        booking: {
            id: number;
            service: {
                title: string;
            };
        };
    }[];
    pagination: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}>;
/**
 * Get provider withdrawal requests
 */
export declare const getProviderWithdrawals: (userId: number, page?: number, limit?: number, status?: string) => Promise<{
    withdrawals: {
        id: number;
        status: import(".prisma/client").$Enums.WithdrawalStatus;
        providerId: number;
        amount: number;
        notes: string | null;
        requestedAt: Date;
        processedAt: Date | null;
    }[];
    pagination: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}>;
/**
 * Request withdrawal
 */
export declare const requestWithdrawal: (userId: number, amount: number) => Promise<{
    id: number;
    status: import(".prisma/client").$Enums.WithdrawalStatus;
    providerId: number;
    amount: number;
    notes: string | null;
    requestedAt: Date;
    processedAt: Date | null;
}>;
/**
 * Get provider bank account
 */
export declare const getProviderBankAccount: (userId: number) => Promise<{
    accountHolderName: string | null;
    accountNumber: string | null;
    ifscCode: string | null;
    bankName: string | null;
}>;
/**
 * Update provider bank account
 */
export declare const updateProviderBankAccount: (userId: number, bankDetails: {
    accountHolderName: string;
    accountNumber: string;
    ifscCode: string;
    bankName: string;
}) => Promise<{
    accountHolderName: string | null;
    accountNumber: string | null;
    ifscCode: string | null;
    bankName: string | null;
}>;
/**
 * Get provider profile
 */
export declare const getProviderProfile: (userId: number) => Promise<{
    id: number;
    profilePhoto: string | null;
    bio: string | null;
    skillLevel: import(".prisma/client").$Enums.SkillLevel;
    totalServices: number;
    commissionRate: number;
    confidenceScore: number;
    expertise: string[];
    serviceAreas: string[];
    bankAccountNumber: string | null;
    bankIfscCode: string | null;
    bankAccountHolderName: string | null;
    bankName: string | null;
    name: string;
    email: string;
    phoneNumber: string | null;
    city: string | null;
}>;
/**
 * Update provider profile
 */
export declare const updateProviderProfile: (userId: number, profileData: {
    name?: string;
    phoneNumber?: string;
    city?: string;
    bio?: string;
    expertise?: string[];
    serviceAreas?: string[];
    profilePhoto?: string;
}) => Promise<{
    id: number;
    profilePhoto: string | null;
    bio: string | null;
    skillLevel: import(".prisma/client").$Enums.SkillLevel;
    totalServices: number;
    commissionRate: number;
    confidenceScore: number;
    expertise: string[];
    serviceAreas: string[];
    bankAccountNumber: string | null;
    bankIfscCode: string | null;
    bankAccountHolderName: string | null;
    bankName: string | null;
    name: string;
    email: string;
    phoneNumber: string | null;
    city: string | null;
}>;
//# sourceMappingURL=provider.services.d.ts.map