/**
 * Get provider earnings summary
 */
export declare const getEarningsSummary: (providerId: number) => Promise<{
    totalEarnings: number;
    monthlyEarnings: number;
    availableBalance: number;
    pendingWithdrawals: number;
    totalWithdrawn: number;
    commissionRate: number;
    totalBookings: number;
}>;
/**
 * Get earnings breakdown by booking
 */
export declare const getEarningsBreakdown: (providerId: number, page?: number, limit?: number) => Promise<{
    breakdown: {
        bookingId: number;
        serviceTitle: string;
        category: string;
        consumerName: string;
        date: Date;
        totalAmount: number;
        platformFee: number;
        earnings: number;
    }[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}>;
/**
 * Get monthly earnings for chart (last 6 months)
 */
export declare const getMonthlyEarnings: (providerId: number) => Promise<{
    month: string;
    earnings: number;
}[]>;
/**
 * Request withdrawal
 */
export declare const requestWithdrawal: (providerId: number, amount: number) => Promise<{
    id: number;
    status: import(".prisma/client").$Enums.WithdrawalStatus;
    providerId: number;
    amount: number;
    notes: string | null;
    requestedAt: Date;
    processedAt: Date | null;
}>;
/**
 * Get withdrawal history
 */
export declare const getWithdrawalHistory: (providerId: number, page?: number, limit?: number) => Promise<{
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
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}>;
/**
 * Update bank account details
 */
export declare const updateBankAccount: (providerId: number, bankDetails: {
    bankAccountNumber: string;
    bankIfscCode: string;
    bankAccountHolderName: string;
    bankName: string;
}) => Promise<{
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
//# sourceMappingURL=earnings.services.d.ts.map