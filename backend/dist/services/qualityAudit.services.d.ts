interface CreateAuditData {
    bookingId: number;
    userId: number;
    cleanliness: number;
    timeliness: number;
    professionalism: number;
    completeness: number;
    overallRating: number;
    review?: string | undefined;
    photos?: Express.Multer.File[];
    issueReported: boolean;
    issueType?: string | undefined;
    issueDescription?: string | undefined;
    issuePhotos?: Express.Multer.File[];
}
/**
 * Create quality audit for a booking
 */
export declare const createQualityAudit: (data: CreateAuditData) => Promise<{
    id: number;
    createdAt: Date;
    userId: number;
    cleanliness: number;
    timeliness: number;
    professionalism: number;
    completeness: number;
    overallRating: number;
    review: string | null;
    issueReported: boolean;
    issueType: string | null;
    issueDescription: string | null;
    bookingId: number;
    averageScore: number;
    verdict: import(".prisma/client").$Enums.AuditVerdict;
    photos: string[];
    issuePhotos: string[];
}>;
/**
 * Get quality audit by booking ID
 */
export declare const getAuditByBookingId: (bookingId: number, userId: number) => Promise<{
    booking: {
        service: {
            title: string;
        };
        provider: {
            user: {
                name: string;
                id: number;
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
        consumer: {
            name: string;
            id: number;
        };
    } & {
        id: number;
        createdAt: Date;
        updatedAt: Date;
        consumerId: number;
        status: import(".prisma/client").$Enums.BookingStatus;
        serviceId: number;
        scheduledDate: Date;
        scheduledTime: string;
        smartBriefData: import("@prisma/client/runtime/client").JsonValue;
        loyaltyPointsUsed: number;
        providerId: number;
        totalAmount: number;
        loyaltyDiscountAmount: number;
        finalPayableAmount: number | null;
        paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
        paymentId: string | null;
        razorpayOrderId: string | null;
        cancellationReason: string | null;
    };
} & {
    id: number;
    createdAt: Date;
    userId: number;
    cleanliness: number;
    timeliness: number;
    professionalism: number;
    completeness: number;
    overallRating: number;
    review: string | null;
    issueReported: boolean;
    issueType: string | null;
    issueDescription: string | null;
    bookingId: number;
    averageScore: number;
    verdict: import(".prisma/client").$Enums.AuditVerdict;
    photos: string[];
    issuePhotos: string[];
}>;
/**
 * Get all audits for a provider
 */
export declare const getProviderAudits: (providerId: number, page?: number, limit?: number) => Promise<{
    audits: ({
        booking: {
            service: {
                title: string;
            };
            consumer: {
                name: string;
            };
        } & {
            id: number;
            createdAt: Date;
            updatedAt: Date;
            consumerId: number;
            status: import(".prisma/client").$Enums.BookingStatus;
            serviceId: number;
            scheduledDate: Date;
            scheduledTime: string;
            smartBriefData: import("@prisma/client/runtime/client").JsonValue;
            loyaltyPointsUsed: number;
            providerId: number;
            totalAmount: number;
            loyaltyDiscountAmount: number;
            finalPayableAmount: number | null;
            paymentStatus: import(".prisma/client").$Enums.PaymentStatus;
            paymentId: string | null;
            razorpayOrderId: string | null;
            cancellationReason: string | null;
        };
    } & {
        id: number;
        createdAt: Date;
        userId: number;
        cleanliness: number;
        timeliness: number;
        professionalism: number;
        completeness: number;
        overallRating: number;
        review: string | null;
        issueReported: boolean;
        issueType: string | null;
        issueDescription: string | null;
        bookingId: number;
        averageScore: number;
        verdict: import(".prisma/client").$Enums.AuditVerdict;
        photos: string[];
        issuePhotos: string[];
    })[];
    total: number;
    page: number;
    totalPages: number;
    stats: {
        averageScore: number;
        averageRating: number;
        verdictCounts: Record<string, number>;
    };
}>;
export {};
//# sourceMappingURL=qualityAudit.services.d.ts.map