/**
 * Create a new booking with optional loyalty points redemption
 */
export declare const createBooking: (bookingData: {
    consumerId: number;
    serviceId: number;
    scheduledDate: Date;
    scheduledTime: string;
    smartBriefData: any;
    loyaltyPointsToRedeem?: number;
}) => Promise<{
    service: {
        title: string;
        basePrice: number;
    };
    provider: {
        user: {
            name: string;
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
    consumer: {
        name: string;
        email: string;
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
}>;
/**
 * Apply or update loyalty points on an existing unpaid booking
 * Called from the booking confirmation page before payment
 * NEW FLOW: Can only be applied when booking is APPROVED by provider
 */
export declare const applyLoyaltyToBooking: (bookingId: number, consumerId: number, loyaltyPointsToRedeem: number) => Promise<{
    service: {
        title: string;
        basePrice: number;
    };
    provider: {
        user: {
            name: string;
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
}>;
/**
 * Get busy slots for a provider on a specific date
 */
export declare const getBusySlots: (serviceId: number, date: string) => Promise<string[]>;
/**
 * Get booking by ID
 */
export declare const getBookingById: (bookingId: number, userId: number, userRole: string) => Promise<{
    service: {
        id: number;
        title: string;
        description: string;
        basePrice: number;
        images: string[];
    };
    provider: {
        user: {
            name: string;
            id: number;
            email: string;
            phoneNumber: string | null;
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
    qualityAudit: {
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
    } | null;
    consumer: {
        name: string;
        id: number;
        email: string;
        phoneNumber: string | null;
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
}>;
/**
 * Cancel booking (Consumer action)
 */
export declare const cancelBooking: (bookingId: number, consumerId: number, reason: string) => Promise<{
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
}>;
/**
 * Accept a booking request (Provider action)
 * NEW FLOW: Updates status to APPROVED and paymentStatus to APPROVED
 */
export declare const acceptBookingRequest: (bookingId: number, providerId: number) => Promise<{
    service: {
        title: string;
    };
    provider: {
        user: {
            name: string;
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
        email: string;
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
}>;
/**
 * Reject a booking request (Provider action)
 * NEW FLOW: Updates status to CANCELLED and paymentStatus to CANCELLED
 */
export declare const rejectBookingRequest: (bookingId: number, providerId: number, reason: string) => Promise<{
    service: {
        title: string;
    };
    provider: {
        user: {
            name: string;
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
        email: string;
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
}>;
/**
 * Get upcoming bookings for a consumer
 */
export declare const getUpcomingBookings: (userId: number, limit?: number) => Promise<({
    service: {
        title: string;
        basePrice: number;
        images: string[];
    };
    provider: {
        user: {
            name: string;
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
})[]>;
/**
 * Cancel booking by provider (Provider action)
 * Provider can cancel ACCEPTED bookings
 */
export declare const cancelBookingByProvider: (bookingId: number, providerId: number, reason: string) => Promise<{
    service: {
        title: string;
    };
    provider: {
        user: {
            name: string;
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
        email: string;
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
}>;
/**
 * Get recent completed bookings for a consumer
 */
export declare const getRecentBookings: (userId: number, limit?: number) => Promise<({
    service: {
        title: string;
        basePrice: number;
        images: string[];
    };
    provider: {
        user: {
            name: string;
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
    qualityAudit: {
        overallRating: number;
    } | null;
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
})[]>;
//# sourceMappingURL=booking.services.d.ts.map