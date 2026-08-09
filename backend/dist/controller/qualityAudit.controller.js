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
exports.getMyAudits = exports.getProviderAuditsController = exports.getAudit = exports.submitAudit = void 0;
const qualityAudit_services_1 = require("../services/qualityAudit.services");
const prisma_1 = __importDefault(require("../config/prisma"));
const zod_1 = require("zod");
// Validation schema
const createAuditSchema = zod_1.z.object({
    bookingId: zod_1.z.number().int().positive(),
    cleanliness: zod_1.z.number().int().min(1).max(5),
    timeliness: zod_1.z.number().int().min(1).max(5),
    professionalism: zod_1.z.number().int().min(1).max(5),
    completeness: zod_1.z.number().int().min(1).max(5),
    overallRating: zod_1.z.number().int().min(1).max(5),
    review: zod_1.z.string().optional(),
    issueReported: zod_1.z.boolean(),
    issueType: zod_1.z.string().optional(),
    issueDescription: zod_1.z.string().optional(),
});
/**
 * Submit quality audit
 * POST /api/v1/audits
 * @access Private (CONSUMER only)
 */
const submitAudit = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Not authenticated',
            });
            return;
        }
        if (req.user.role !== 'CONSUMER') {
            res.status(403).json({
                success: false,
                message: 'Access denied. Consumer role required.',
            });
            return;
        }
        // Parse and validate request body
        // Handle both string and number inputs from FormData
        const parseNumber = (value) => {
            const parsed = typeof value === 'string' ? parseInt(value, 10) : Number(value);
            return isNaN(parsed) ? 0 : parsed;
        };
        const parseBoolean = (value) => {
            if (typeof value === 'boolean')
                return value;
            if (typeof value === 'string')
                return value === 'true' || value === '1';
            return Boolean(value);
        };
        const validatedData = createAuditSchema.parse({
            bookingId: parseNumber(req.body.bookingId),
            cleanliness: parseNumber(req.body.cleanliness),
            timeliness: parseNumber(req.body.timeliness),
            professionalism: parseNumber(req.body.professionalism),
            completeness: parseNumber(req.body.completeness),
            overallRating: parseNumber(req.body.overallRating),
            review: req.body.review || undefined,
            issueReported: parseBoolean(req.body.issueReported),
            issueType: req.body.issueType || undefined,
            issueDescription: req.body.issueDescription || undefined,
        });
        // Get uploaded files
        const files = req.files;
        const photos = ((_a = files === null || files === void 0 ? void 0 : files.photos) === null || _a === void 0 ? void 0 : _a.filter(f => f.buffer && f.buffer.length > 0)) || [];
        const issuePhotos = ((_b = files === null || files === void 0 ? void 0 : files.issuePhotos) === null || _b === void 0 ? void 0 : _b.filter(f => f.buffer && f.buffer.length > 0)) || [];
        // Build audit data conditionally
        const auditData = {
            bookingId: validatedData.bookingId,
            userId: req.user.userId,
            cleanliness: validatedData.cleanliness,
            timeliness: validatedData.timeliness,
            professionalism: validatedData.professionalism,
            completeness: validatedData.completeness,
            overallRating: validatedData.overallRating,
            issueReported: validatedData.issueReported,
        };
        if (validatedData.review)
            auditData.review = validatedData.review;
        if (validatedData.issueType)
            auditData.issueType = validatedData.issueType;
        if (validatedData.issueDescription)
            auditData.issueDescription = validatedData.issueDescription;
        if (photos.length > 0)
            auditData.photos = photos;
        if (issuePhotos.length > 0)
            auditData.issuePhotos = issuePhotos;
        const audit = yield (0, qualityAudit_services_1.createQualityAudit)(auditData);
        res.status(201).json({
            success: true,
            message: 'Quality audit submitted successfully',
            data: audit,
        });
    }
    catch (error) {
        console.error('Submit audit error:', error);
        if (error instanceof zod_1.z.ZodError) {
            res.status(400).json({
                success: false,
                message: 'Validation error',
                errors: error.errors.map(err => ({
                    field: err.path.join('.'),
                    message: err.message,
                })),
            });
            return;
        }
        res.status(400).json({
            success: false,
            message: error.message || 'Failed to submit audit',
        });
    }
});
exports.submitAudit = submitAudit;
/**
 * Get audit by booking ID
 * GET /api/v1/audits/booking/:bookingId
 * @access Private (CONSUMER, PROVIDER)
 */
const getAudit = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Not authenticated',
            });
            return;
        }
        const bookingIdParam = Array.isArray(req.params.bookingId)
            ? req.params.bookingId[0]
            : req.params.bookingId;
        const bookingId = parseInt(bookingIdParam || '0');
        if (isNaN(bookingId)) {
            res.status(400).json({
                success: false,
                message: 'Invalid booking ID',
            });
            return;
        }
        const audit = yield (0, qualityAudit_services_1.getAuditByBookingId)(bookingId, req.user.userId);
        res.status(200).json({
            success: true,
            data: audit,
        });
    }
    catch (error) {
        console.error('Get audit error:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Failed to fetch audit',
        });
    }
});
exports.getAudit = getAudit;
/**
 * Get provider audits
 * GET /api/v1/audits/provider/:providerId
 * @access Private (PROVIDER, ADMIN)
 */
const getProviderAuditsController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Not authenticated',
            });
            return;
        }
        const providerIdParam = Array.isArray(req.params.providerId)
            ? req.params.providerId[0]
            : req.params.providerId;
        const providerId = parseInt(providerIdParam || '0');
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        if (isNaN(providerId)) {
            res.status(400).json({
                success: false,
                message: 'Invalid provider ID',
            });
            return;
        }
        const result = yield (0, qualityAudit_services_1.getProviderAudits)(providerId, page, limit);
        res.status(200).json({
            success: true,
            data: result,
        });
    }
    catch (error) {
        console.error('Get provider audits error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch audits',
        });
    }
});
exports.getProviderAuditsController = getProviderAuditsController;
/**
 * Get current provider's audits
 * GET /api/v1/audits/my-audits
 * @access Private (PROVIDER only)
 */
const getMyAudits = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Not authenticated',
            });
            return;
        }
        if (req.user.role !== 'PROVIDER') {
            res.status(403).json({
                success: false,
                message: 'Access denied. Provider role required.',
            });
            return;
        }
        // Get provider ID
        const provider = yield prisma_1.default.provider.findUnique({
            where: { userId: req.user.userId },
        });
        if (!provider) {
            res.status(404).json({
                success: false,
                message: 'Provider profile not found',
            });
            return;
        }
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const verdict = req.query.verdict;
        // Build where clause
        const where = {
            booking: {
                providerId: provider.id,
            },
        };
        if (verdict && verdict !== 'all') {
            where.verdict = verdict.toUpperCase();
        }
        const skip = (page - 1) * limit;
        const [audits, total] = yield Promise.all([
            prisma_1.default.qualityAudit.findMany({
                where,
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
            prisma_1.default.qualityAudit.count({ where }),
        ]);
        // Calculate stats
        const stats = yield prisma_1.default.qualityAudit.aggregate({
            where: {
                booking: {
                    providerId: provider.id,
                },
            },
            _avg: {
                averageScore: true,
                overallRating: true,
                cleanliness: true,
                timeliness: true,
                professionalism: true,
                completeness: true,
            },
        });
        const verdictCounts = yield prisma_1.default.qualityAudit.groupBy({
            by: ['verdict'],
            where: {
                booking: {
                    providerId: provider.id,
                },
            },
            _count: true,
        });
        res.status(200).json({
            success: true,
            data: {
                audits,
                pagination: {
                    page,
                    limit,
                    total,
                    totalPages: Math.ceil(total / limit),
                },
                stats: {
                    averageScore: Math.round((stats._avg.averageScore || 0) * 10) / 10,
                    averageRating: Math.round((stats._avg.overallRating || 0) * 10) / 10,
                    averageCleanliness: Math.round((stats._avg.cleanliness || 0) * 10) / 10,
                    averageTimeliness: Math.round((stats._avg.timeliness || 0) * 10) / 10,
                    averageProfessionalism: Math.round((stats._avg.professionalism || 0) * 10) / 10,
                    averageCompleteness: Math.round((stats._avg.completeness || 0) * 10) / 10,
                    verdictCounts: verdictCounts.reduce((acc, item) => {
                        acc[item.verdict] = item._count;
                        return acc;
                    }, {}),
                },
            },
        });
    }
    catch (error) {
        console.error('Get my audits error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch audits',
        });
    }
});
exports.getMyAudits = getMyAudits;
//# sourceMappingURL=qualityAudit.controller.js.map