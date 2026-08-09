interface PaginationParams {
    page: number;
    limit: number;
}
interface ProviderFilters extends PaginationParams {
    search?: string | undefined;
    skillLevel?: string | undefined;
    status?: string | undefined;
}
interface ServiceFilters extends PaginationParams {
    search?: string | undefined;
    approvalStatus?: string | undefined;
    categoryId?: number | undefined;
}
interface BookingFilters extends PaginationParams {
    status?: string | undefined;
    search?: string | undefined;
}
interface UserFilters extends PaginationParams {
    search?: string | undefined;
    role?: string | undefined;
}
interface DisputeFilters extends PaginationParams {
    status?: string | undefined;
}
interface FlaggedFilters extends PaginationParams {
    status?: string | undefined;
}
/**
 * Get all providers with pagination and filters
 */
export declare const getAllProviders: (filters: ProviderFilters) => Promise<{
    providers: ({
        user: {
            name: string;
            id: number;
            email: string;
            phoneNumber: string | null;
            city: string | null;
            isActive: boolean;
            createdAt: Date;
        };
        _count: {
            services: number;
            bookings: number;
        };
        services: {
            id: number;
            isActive: boolean;
            title: string;
            isApproved: boolean;
        }[];
        flaggedStatus: {
            id: number;
            status: string;
            providerId: number;
            resolvedAt: Date | null;
            needsImprovementCount: number;
            flaggedAt: Date;
        } | null;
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
    })[];
    pagination: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}>;
/**
 * Get provider details with full information
 */
export declare const getProviderDetails: (providerId: number) => Promise<{
    auditStats: {
        total: number;
        averageRating: number;
        breakdown: (import(".prisma/client").Prisma.PickEnumerable<import(".prisma/client").Prisma.QualityAuditGroupByOutputType, "verdict"[]> & {
            _count: number;
        })[];
    };
    user: {
        name: string;
        id: number;
        email: string;
        phoneNumber: string | null;
        city: string | null;
        isActive: boolean;
        createdAt: Date;
        lastLogin: Date | null;
    };
    _count: {
        services: number;
        bookings: number;
        achievements: number;
    };
    services: ({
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
    })[];
    bookings: ({
        service: {
            title: string;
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
    })[];
    achievements: {
        id: number;
        type: import(".prisma/client").$Enums.AchievementType;
        providerId: number;
        earnedAt: Date;
    }[];
    flaggedStatus: {
        id: number;
        status: string;
        providerId: number;
        resolvedAt: Date | null;
        needsImprovementCount: number;
        flaggedAt: Date;
    } | null;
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
/**
 * Update provider status (activate/deactivate)
 */
export declare const updateProviderStatus: (providerId: number, isActive: boolean, reason?: string) => Promise<{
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
}>;
/**
 * Get flagged providers
 */
export declare const getFlaggedProviders: (filters: FlaggedFilters) => Promise<{
    flaggedProviders: ({
        provider: {
            user: {
                name: string;
                id: number;
                email: string;
                phoneNumber: string | null;
            };
            bookings: ({
                service: {
                    title: string;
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
            })[];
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
        status: string;
        providerId: number;
        resolvedAt: Date | null;
        needsImprovementCount: number;
        flaggedAt: Date;
    })[];
    pagination: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}>;
/**
 * Resolve flagged provider
 */
export declare const resolveFlaggedProvider: (providerId: number, action: "CLEAR" | "SUSPEND" | "WARN", notes: string, adminId: number) => Promise<{
    id: number;
    status: string;
    providerId: number;
    resolvedAt: Date | null;
    needsImprovementCount: number;
    flaggedAt: Date;
}>;
/**
 * Get all services with filters
 */
export declare const getAllServices: (filters: ServiceFilters) => Promise<{
    services: ({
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
    })[];
    pagination: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}>;
/**
 * Approve service
 */
export declare const approveService: (serviceId: number, adminId: number) => Promise<{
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
/**
 * Reject service
 */
export declare const rejectService: (serviceId: number, reason: string, adminId: number) => Promise<{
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
/**
 * Get all bookings with filters
 */
export declare const getAllBookings: (filters: BookingFilters) => Promise<{
    bookings: ({
        service: {
            category: {
                name: string;
                id: number;
                isActive: boolean;
                createdAt: Date;
                slug: string;
                icon: string | null;
            };
            title: string;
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
    })[];
    pagination: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}>;
/**
 * Get all users with filters
 */
export declare const getAllUsers: (filters: UserFilters) => Promise<{
    users: {
        name: string;
        id: number;
        email: string;
        role: import(".prisma/client").$Enums.Role;
        phoneNumber: string | null;
        city: string | null;
        isActive: boolean;
        isVerified: boolean;
        createdAt: Date;
        lastLogin: Date | null;
        provider: {
            id: number;
            skillLevel: import(".prisma/client").$Enums.SkillLevel;
            confidenceScore: number;
        } | null;
        _count: {
            consumerBookings: number;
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
 * Update user status
 */
export declare const updateUserStatus: (userId: number, isActive: boolean, reason?: string) => Promise<{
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
}>;
/**
 * Get system statistics with accurate revenue calculation
 */
export declare const getSystemStats: () => Promise<{
    totalUsers: number;
    totalProviders: number;
    totalServices: number;
    totalBookings: number;
    activeServices: number;
    pendingServices: number;
    openDisputes: number;
    flaggedProviders: number;
    gmv: number;
    platformGrossRevenue: number;
    platformNetRevenue: number;
    providerEarnings: number;
    totalRevenue: number;
}>;
/**
 * Get disputes list
 */
export declare const getDisputesList: (filters: DisputeFilters) => Promise<{
    disputes: ({
        user: {
            name: string;
            email: string;
        };
        booking: {
            service: {
                title: string;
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
        };
    } & {
        id: number;
        createdAt: Date;
        status: import(".prisma/client").$Enums.DisputeStatus;
        description: string | null;
        bookingId: number;
        raisedBy: number;
        reason: string;
        resolution: string | null;
        resolvedBy: number | null;
        resolvedAt: Date | null;
    })[];
    pagination: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}>;
/**
 * Resolve dispute
 */
export declare const resolveDispute: (disputeId: number, resolution: string, action: "RESOLVED" | "DISMISSED", adminId: number) => Promise<{
    id: number;
    createdAt: Date;
    status: import(".prisma/client").$Enums.DisputeStatus;
    description: string | null;
    bookingId: number;
    raisedBy: number;
    reason: string;
    resolution: string | null;
    resolvedBy: number | null;
    resolvedAt: Date | null;
}>;
/**
 * Get full user detail for admin
 */
export declare const getUserDetail: (userId: number) => Promise<{
    user: {
        provider: ({
            _count: {
                services: number;
                bookings: number;
            };
            bookings: ({
                service: {
                    category: {
                        name: string;
                    };
                    title: string;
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
            })[];
            achievements: {
                id: number;
                type: import(".prisma/client").$Enums.AchievementType;
                providerId: number;
                earnedAt: Date;
            }[];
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
        }) | null;
        consumerBookings: ({
            service: {
                category: {
                    name: string;
                };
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
        })[];
        loyaltyWallet: {
            pointsBalance: number;
        } | null;
    } & {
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
    consumerStats: {
        totalBookings: number;
        totalSpent: number;
        loyaltyPoints: number;
        lastBooking: {
            createdAt: Date;
            status: import(".prisma/client").$Enums.BookingStatus;
        } | null;
    } | null;
    providerStats: {
        confidenceScore: number;
        skillLevel: import(".prisma/client").$Enums.SkillLevel;
        totalServices: number;
        commissionRate: number;
        totalEarnings: number;
        achievements: {
            id: number;
            type: import(".prisma/client").$Enums.AchievementType;
            providerId: number;
            earnedAt: Date;
        }[];
    } | null;
}>;
/**
 * Toggle user active status (admin)
 */
export declare const toggleUserStatus: (userId: number) => Promise<{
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
}>;
/**
 * Soft-delete user (set isActive = false)
 */
export declare const softDeleteUser: (userId: number) => Promise<{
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
}>;
interface CommissionRate {
    skillLevel: string;
    commissionRate: number;
}
export declare const getCommissionRates: () => Promise<({
    skillLevel: "BRONZE";
    commissionRate: number;
} | {
    skillLevel: "SILVER";
    commissionRate: number;
} | {
    skillLevel: "GOLD";
    commissionRate: number;
} | {
    skillLevel: "PLATINUM";
    commissionRate: number;
} | {
    skillLevel: "DIAMOND";
    commissionRate: number;
})[]>;
export declare const updateCommissionRates: (rates: CommissionRate[], adminId: number) => Promise<{
    success: boolean;
    message: string;
    results: {
        skillLevel: string;
        oldRate: number;
        newRate: number;
        updated: boolean;
    }[];
}>;
export declare const getCommissionHistory: () => Promise<{
    id: number;
    skillLevel: import(".prisma/client").$Enums.SkillLevel;
    currentRate: number;
    updatedAt: Date;
    oldRate: number;
    changedBy: string;
}[]>;
export {};
//# sourceMappingURL=admin.services.d.ts.map