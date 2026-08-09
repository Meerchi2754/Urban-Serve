/**
 * Dashboard Services
 * Provides data aggregation for role-specific dashboards
 */
export declare const getConsumerDashboardData: (userId: number) => Promise<{
    stats: {
        upcomingBookings: number;
        totalBookings: number;
        loyaltyPoints: number;
    };
    upcomingBookings: {
        id: number;
        serviceName: string;
        providerName: string;
        date: string;
        time: string;
        status: import(".prisma/client").$Enums.BookingStatus;
        amount: number;
    }[];
    recentBookings: {
        id: number;
        serviceName: string;
        providerName: string;
        date: string;
        time: string;
        status: import(".prisma/client").$Enums.BookingStatus;
        amount: number;
        rating: number | undefined;
    }[];
    loyaltyData: {
        totalPoints: number;
        recentActivity: never[];
    };
}>;
export declare const getProviderDashboardData: (userId: number) => Promise<{
    stats: {
        pendingRequests: number;
        monthlyEarnings: number;
        averageRating: number;
        totalServices: number;
    };
    skillLevel: {
        currentLevel: import(".prisma/client").$Enums.SkillLevel;
        pointsEarned: number;
        pointsToNextLevel: number;
        nextLevel: string;
    };
    pendingRequests: {
        id: number;
        consumerName: string;
        serviceName: string;
        date: string;
        time: string;
        status: import(".prisma/client").$Enums.BookingStatus;
        amount: number;
    }[];
    upcomingSchedule: {
        id: number;
        consumerName: string;
        serviceName: string;
        date: string;
        time: string;
        status: import(".prisma/client").$Enums.BookingStatus;
        amount: number;
    }[];
    recentEarnings: {
        id: number;
        amount: number;
        serviceName: string;
        date: string;
    }[];
    achievements: {
        id: number;
        type: import(".prisma/client").$Enums.AchievementType;
        icon: string;
        isNew: boolean;
    }[];
}>;
export declare const getSubAdminDashboardData: () => Promise<{
    stats: {
        pendingServices: number;
        flaggedServices: number;
        newMessages: number;
        approvedToday: number;
    };
    pendingServices: {
        id: number;
        title: string;
        providerName: string;
        category: string;
        submissionDate: string;
        price: number;
        approvalStatus: import(".prisma/client").$Enums.ApprovalStatus;
    }[];
    recentMessages: {
        id: number;
        sender: string;
        subject: string;
        preview: string;
        timestamp: string;
        isUnread: boolean;
    }[];
}>;
export declare const getAdminDashboardData: () => Promise<{
    stats: {
        totalUsers: number;
        totalProviders: number;
        totalBookings: number;
        totalRevenue: number;
        gmv: number;
        platformGrossRevenue: number;
        platformNetRevenue: number;
        activeServices: number;
        openDisputes: number;
    };
    revenueTrend: {
        month: string;
        revenue: number;
    }[];
    bookingsTrend: {
        month: string;
        bookings: number;
    }[];
    recentAlerts: ({
        id: number;
        type: "dispute";
        message: string;
        timestamp: string;
        severity: "high";
    } | {
        id: number;
        type: "flagged_provider";
        message: string;
        timestamp: string;
        severity: "medium";
    })[];
    topServices: {
        id: number;
        title: string;
        bookingsCount: number;
        revenue: number;
        trend: "stable";
    }[];
    topProviders: {
        id: number;
        name: string;
        earnings: number;
        rating: number;
        photo: string;
        skillLevel: import(".prisma/client").$Enums.SkillLevel;
    }[];
}>;
//# sourceMappingURL=dashboard.services.d.ts.map