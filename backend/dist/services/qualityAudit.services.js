"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getProviderAudits = exports.getAuditByBookingId = exports.createQualityAudit = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
const cloudinary_util_1 = require("../utils/cloudinary.util");
const email_util_1 = require("../utils/email.util");
/**
 * Calculate audit verdict based on average score
 */
const calculateVerdict = (averageScore) => {
    if (averageScore >= 90)
        return 'EXCELLENT';
    if (averageScore >= 70)
        return 'GOOD';
    if (averageScore >= 50)
        return 'ACCEPTABLE';
    return 'NEEDS_IMPROVEMENT';
};
/**
 * Upload multiple images to Cloudinary
 */
const uploadImages = (files, folder) => __awaiter(void 0, void 0, void 0, function* () {
    // Filter out empty files
    const validFiles = files.filter(file => file.buffer && file.buffer.length > 0);
    if (validFiles.length === 0) {
        return [];
    }
    const uploadPromises = validFiles.map((file) => (0, cloudinary_util_1.uploadToCloudinary)(file.buffer, folder));
    const results = yield Promise.all(uploadPromises);
    return results.map((result) => result.secure_url);
});
/**
 * Create quality audit for a booking
 */
const createQualityAudit = (data) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c;
    // Verify booking exists and belongs to user
    const booking = yield prisma_1.default.booking.findUnique({
        where: { id: data.bookingId },
        include: {
            consumer: {
                select: {
                    name: true,
                    email: true,
                },
            },
            service: {
                select: {
                    title: true,
                },
            },
            provider: {
                include: {
                    user: {
                        select: {
                            name: true,
                            email: true,
                        },
                    },
                },
            },
        },
    });
    if (!booking) {
        throw new Error('Booking not found');
    }
    if (booking.consumerId !== data.userId) {
        throw new Error('Unauthorized: This booking does not belong to you');
    }
    if (booking.status !== 'COMPLETED') {
        throw new Error('Can only audit completed bookings');
    }
    // Check if audit already exists
    const existingAudit = yield prisma_1.default.qualityAudit.findUnique({
        where: { bookingId: data.bookingId },
    });
    if (existingAudit) {
        throw new Error('Quality audit already submitted for this booking');
    }
    // Calculate average score
    const averageScore = (data.cleanliness + data.timeliness + data.professionalism + data.completeness) / 4;
    const verdict = calculateVerdict(averageScore);
    // Upload photos to Cloudinary with proper folder structure
    let photoUrls = [];
    let issuePhotoUrls = [];
    if (data.photos && data.photos.length > 0) {
        photoUrls = yield uploadImages(data.photos, `audit-photos`);
    }
    if (data.issuePhotos && data.issuePhotos.length > 0) {
        issuePhotoUrls = yield uploadImages(data.issuePhotos, `audit-issue-photos`);
    }
    // Create quality audit
    const audit = yield prisma_1.default.qualityAudit.create({
        data: {
            bookingId: data.bookingId,
            userId: data.userId,
            cleanliness: data.cleanliness,
            timeliness: data.timeliness,
            professionalism: data.professionalism,
            completeness: data.completeness,
            overallRating: data.overallRating,
            averageScore,
            verdict,
            review: (_a = data.review) !== null && _a !== void 0 ? _a : null,
            photos: photoUrls,
            issueReported: data.issueReported,
            issueType: (_b = data.issueType) !== null && _b !== void 0 ? _b : null,
            issueDescription: (_c = data.issueDescription) !== null && _c !== void 0 ? _c : null,
            issuePhotos: issuePhotoUrls,
        },
    });
    // Update provider stats based on verdict
    if (verdict === 'EXCELLENT') {
        // Award quality bonus (can be implemented later)
        console.log('Quality bonus awarded to provider');
    }
    else if (verdict === 'NEEDS_IMPROVEMENT') {
        // Check if provider has 3+ poor audits
        const poorAuditsCount = yield prisma_1.default.qualityAudit.count({
            where: {
                booking: {
                    providerId: booking.providerId,
                },
                verdict: 'NEEDS_IMPROVEMENT',
            },
        });
        if (poorAuditsCount >= 3) {
            // Flag provider account
            yield prisma_1.default.flaggedProvider.upsert({
                where: {
                    providerId: booking.providerId,
                },
                update: {
                    needsImprovementCount: poorAuditsCount,
                    status: 'UNDER_REVIEW',
                },
                create: {
                    providerId: booking.providerId,
                    needsImprovementCount: poorAuditsCount,
                    status: 'UNDER_REVIEW',
                },
            });
            console.log(`Provider ${booking.providerId} flagged for poor quality`);
        }
    }
    // Send email to provider
    try {
        yield (0, email_util_1.sendEmail)({
            to: booking.provider.user.email,
            subject: 'Quality Audit Received - Urban Rozgar',
            html: `
        <h1>Quality Audit Received</h1>
        <p>Hi ${booking.provider.user.name},</p>
        <p>${booking.consumer.name} has submitted a quality audit for <strong>${booking.service.title}</strong>.</p>
        <p><strong>Verdict:</strong> ${verdict}</p>
        <p><strong>Average Score:</strong> ${averageScore.toFixed(1)}/5</p>
        <p><strong>Overall Rating:</strong> ${data.overallRating}/5</p>
        ${data.review ? `<p><strong>Review:</strong> ${data.review}</p>` : ''}
        <p>You can view the full audit details in your dashboard.</p>
        <p>Thank you for using Urban Rozgar!</p>
      `,
        });
    }
    catch (error) {
        console.error('Failed to send audit email:', error);
    }
    return audit;
});
exports.createQualityAudit = createQualityAudit;
/**
 * Get quality audit by booking ID
 */
const getAuditByBookingId = (bookingId, userId) => __awaiter(void 0, void 0, void 0, function* () {
    const audit = yield prisma_1.default.qualityAudit.findUnique({
        where: { bookingId },
        include: {
            booking: {
                include: {
                    consumer: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                    service: {
                        select: {
                            title: true,
                        },
                    },
                    provider: {
                        include: {
                            user: {
                                select: {
                                    id: true,
                                    name: true,
                                },
                            },
                        },
                    },
                },
            },
        },
    });
    if (!audit) {
        throw new Error('Quality audit not found');
    }
    // Verify access rights
    const booking = audit.booking;
    if (booking.consumerId !== userId && booking.provider.user.id !== userId) {
        throw new Error('Unauthorized access to this audit');
    }
    return audit;
});
exports.getAuditByBookingId = getAuditByBookingId;
/**
 * Get all audits for a provider
 */
const getProviderAudits = (providerId_1, ...args_1) => __awaiter(void 0, [providerId_1, ...args_1], void 0, function* (providerId, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const [audits, total] = yield Promise.all([
        prisma_1.default.qualityAudit.findMany({
            where: {
                booking: {
                    providerId,
                },
            },
            include: {
                booking: {
                    include: {
                        consumer: {
                            select: {
                                name: true,
                            },
                        },
                        service: {
                            select: {
                                title: true,
                            },
                        },
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
            skip,
            take: limit,
        }),
        prisma_1.default.qualityAudit.count({
            where: {
                booking: {
                    providerId,
                },
            },
        }),
    ]);
    // Calculate stats
    const stats = yield prisma_1.default.qualityAudit.aggregate({
        where: {
            booking: {
                providerId,
            },
        },
        _avg: {
            averageScore: true,
            overallRating: true,
        },
    });
    const verdictCounts = yield prisma_1.default.qualityAudit.groupBy({
        by: ['verdict'],
        where: {
            booking: {
                providerId,
            },
        },
        _count: true,
    });
    return {
        audits,
        total,
        page,
        totalPages: Math.ceil(total / limit),
        stats: {
            averageScore: stats._avg.averageScore || 0,
            averageRating: stats._avg.overallRating || 0,
            verdictCounts: verdictCounts.reduce((acc, item) => {
                acc[item.verdict] = item._count;
                return acc;
            }, {}),
        },
    };
});
exports.getProviderAudits = getProviderAudits;
//# sourceMappingURL=qualityAudit.services.js.map