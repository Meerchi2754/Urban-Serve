export declare const getRevenueAnalytics: (months?: number) => Promise<{
    trend: {
        month: string;
        gross: number;
        net: number;
        gmv: number;
    }[];
    byCategory: {
        category: string;
        revenue: number;
    }[];
    summary: {
        totalGmv: number;
        totalGross: number;
        totalNet: number;
    };
}>;
export declare const getUserAnalytics: (months?: number) => Promise<{
    trend: {
        month: string;
        consumers: number;
        providers: number;
    }[];
    byRole: {
        role: string;
        count: number;
    }[];
}>;
export declare const getBookingAnalytics: (months?: number) => Promise<{
    trend: {
        month: string;
        bookings: number;
    }[];
    statusDistribution: {
        status: "PENDING" | "ACCEPTED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED" | "DISPUTED";
        count: number;
    }[];
    cancellationRate: number;
    totalBookings: number;
}>;
export declare const getQualityAnalytics: (months?: number) => Promise<{
    trend: {
        month: string;
        avgScore: number;
    }[];
    verdictDistribution: {
        verdict: "EXCELLENT" | "GOOD" | "ACCEPTABLE" | "NEEDS_IMPROVEMENT";
        count: number;
    }[];
    overallAvgScore: number;
    overallAvgRating: number;
}>;
export declare const getTopPerformers: () => Promise<{
    id: number;
    name: string;
    email: string;
    photo: string | null;
    skillLevel: import(".prisma/client").$Enums.SkillLevel;
    confidenceScore: number;
    bookingsThisMonth: number;
    earningsThisMonth: number;
    totalBookings: number;
}[]>;
//# sourceMappingURL=analytics.admin.services.d.ts.map