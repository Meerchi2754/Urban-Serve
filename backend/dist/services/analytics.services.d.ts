/**
 * Analytics Services
 * Provides data for charts and reports
 */
/**
 * Get revenue trend data
 */
export declare const getRevenueTrend: (months?: number) => Promise<{
    month: string;
    revenue: number;
}[]>;
/**
 * Get bookings trend data
 */
export declare const getBookingsTrend: (months?: number) => Promise<{
    month: string;
    bookings: number;
}[]>;
/**
 * Get top services by bookings
 */
export declare const getTopServices: (limit?: number) => Promise<{
    id: number;
    title: string;
    bookings: number;
    revenue: number;
}[]>;
/**
 * Get top providers by earnings
 */
export declare const getTopProviders: (limit?: number) => Promise<{
    id: number;
    name: string;
    earnings: number;
    rating: number;
}[]>;
/**
 * Get recent alerts (disputes and flagged providers)
 */
export declare const getRecentAlerts: (limit?: number) => Promise<({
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
})[]>;
//# sourceMappingURL=analytics.services.d.ts.map