export declare class LoyaltyService {
    /**
     * Get or create loyalty wallet for a consumer
     */
    static getOrCreateWallet(userId: number): Promise<{
        id: number;
        pointsBalance: number;
        discountValue: number;
        createdAt: Date;
        updatedAt: Date;
    }>;
    /**
     * Get transaction history with pagination
     */
    static getTransactionHistory(userId: number, page?: number, limit?: number): Promise<{
        transactions: {
            id: number;
            points: number;
            type: import(".prisma/client").$Enums.LoyaltyTransactionType;
            description: string;
            createdAt: Date;
            booking: {
                id: number;
                serviceTitle: string;
                totalAmount: number;
            } | null;
        }[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    /**
     * Award loyalty points for a booking
     */
    static awardPoints(userId: number, bookingId: number, points: number): Promise<{
        id: number;
        createdAt: Date;
        type: import(".prisma/client").$Enums.LoyaltyTransactionType;
        bookingId: number | null;
        walletId: number;
        points: number;
    }>;
    /**
     * Redeem loyalty points for a booking
     */
    static redeemPoints(userId: number, bookingId: number, points: number): Promise<{
        id: number;
        createdAt: Date;
        type: import(".prisma/client").$Enums.LoyaltyTransactionType;
        bookingId: number | null;
        walletId: number;
        points: number;
    }>;
    /**
     * Get transaction description based on type and booking
     */
    private static getTransactionDescription;
}
//# sourceMappingURL=loyalty.services.d.ts.map