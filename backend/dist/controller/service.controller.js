"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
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
exports.getServiceReviews = exports.getMyServices = exports.toggleServiceStatus = exports.rejectService = exports.approveService = exports.deleteService = exports.updateService = exports.getServiceById = exports.getServices = exports.createService = void 0;
const serviceService = __importStar(require("../services/service.services"));
const validation_util_1 = require("../utils/validation.util");
const prisma_1 = __importDefault(require("../config/prisma"));
const createService = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const validation = validation_util_1.createServiceSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: validation.error.errors.map(err => ({
                    field: err.path.join('.'),
                    message: err.message,
                })),
            });
        }
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Not authenticated',
            });
        }
        // Get provider ID from user
        const provider = yield prisma_1.default.provider.findUnique({
            where: { userId: req.user.userId },
        });
        if (!provider) {
            return res.status(403).json({
                success: false,
                message: 'Provider profile not found',
            });
        }
        // Prepare data with proper types
        const serviceData = {
            title: validation.data.title,
            description: validation.data.description,
            categoryId: validation.data.categoryId,
            basePrice: validation.data.basePrice,
        };
        if (validation.data.images)
            serviceData.images = validation.data.images;
        if (validation.data.tags)
            serviceData.tags = validation.data.tags;
        if (validation.data.pricingNote)
            serviceData.pricingNote = validation.data.pricingNote;
        if (validation.data.minBookingHours)
            serviceData.minBookingHours = validation.data.minBookingHours;
        const service = yield serviceService.createService(provider.id, serviceData);
        res.status(201).json({
            success: true,
            message: 'Service created successfully. Awaiting approval.',
            data: service,
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to create service',
        });
    }
});
exports.createService = createService;
const getServices = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { categoryId, providerId, isApproved, search, minPrice, maxPrice } = req.query;
        const filters = {};
        if (categoryId && typeof categoryId === 'string')
            filters.categoryId = parseInt(categoryId);
        if (providerId && typeof providerId === 'string')
            filters.providerId = parseInt(providerId);
        if (isApproved !== undefined)
            filters.isApproved = isApproved === 'true';
        if (search && typeof search === 'string')
            filters.search = search;
        if (minPrice && typeof minPrice === 'string')
            filters.minPrice = parseFloat(minPrice);
        if (maxPrice && typeof maxPrice === 'string')
            filters.maxPrice = parseFloat(maxPrice);
        const services = yield serviceService.getServices(filters);
        res.status(200).json({
            success: true,
            count: services.length,
            data: services,
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch services',
        });
    }
});
exports.getServices = getServices;
const getServiceById = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        if (!id || Array.isArray(id)) {
            return res.status(400).json({
                success: false,
                message: 'Valid Service ID is required',
            });
        }
        const service = yield serviceService.getServiceById(parseInt(id));
        res.status(200).json({
            success: true,
            data: service,
        });
    }
    catch (error) {
        res.status(404).json({
            success: false,
            message: error.message || 'Service not found',
        });
    }
});
exports.getServiceById = getServiceById;
const updateService = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        if (!id || Array.isArray(id)) {
            return res.status(400).json({
                success: false,
                message: 'Valid Service ID is required',
            });
        }
        const validation = validation_util_1.updateServiceSchema.safeParse(req.body);
        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: validation.error.errors.map(err => ({
                    field: err.path.join('.'),
                    message: err.message,
                })),
            });
        }
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Not authenticated',
            });
        }
        // Get provider ID from user
        const provider = yield prisma_1.default.provider.findUnique({
            where: { userId: req.user.userId },
        });
        if (!provider) {
            return res.status(403).json({
                success: false,
                message: 'Provider profile not found',
            });
        }
        // Prepare update data with proper types
        const updateData = {};
        if (validation.data.title !== undefined)
            updateData.title = validation.data.title;
        if (validation.data.description !== undefined)
            updateData.description = validation.data.description;
        if (validation.data.categoryId !== undefined)
            updateData.categoryId = validation.data.categoryId;
        if (validation.data.basePrice !== undefined)
            updateData.basePrice = validation.data.basePrice;
        if (validation.data.images !== undefined)
            updateData.images = validation.data.images;
        if (validation.data.tags !== undefined)
            updateData.tags = validation.data.tags;
        if (validation.data.pricingNote !== undefined)
            updateData.pricingNote = validation.data.pricingNote;
        if (validation.data.minBookingHours !== undefined)
            updateData.minBookingHours = validation.data.minBookingHours;
        const service = yield serviceService.updateService(parseInt(id), provider.id, updateData);
        res.status(200).json({
            success: true,
            message: 'Service updated successfully. Awaiting re-approval.',
            data: service,
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to update service',
        });
    }
});
exports.updateService = updateService;
const deleteService = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        if (!id || Array.isArray(id)) {
            return res.status(400).json({
                success: false,
                message: 'Valid Service ID is required',
            });
        }
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Not authenticated',
            });
        }
        // Get provider ID from user
        const provider = yield prisma_1.default.provider.findUnique({
            where: { userId: req.user.userId },
        });
        if (!provider) {
            return res.status(403).json({
                success: false,
                message: 'Provider profile not found',
            });
        }
        const result = yield serviceService.deleteService(parseInt(id), provider.id);
        res.status(200).json({
            success: true,
            message: result.message,
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to delete service',
        });
    }
});
exports.deleteService = deleteService;
const approveService = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { id } = req.params;
        if (!id || Array.isArray(id)) {
            return res.status(400).json({
                success: false,
                message: 'Valid Service ID is required',
            });
        }
        const adminId = (_a = req.user) === null || _a === void 0 ? void 0 : _a.userId;
        if (!adminId) {
            return res.status(403).json({
                success: false,
                message: 'Unauthorized',
            });
        }
        const service = yield serviceService.approveService(parseInt(id), adminId);
        res.status(200).json({
            success: true,
            message: 'Service approved successfully',
            data: service,
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to approve service',
        });
    }
});
exports.approveService = approveService;
const rejectService = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        if (!id || Array.isArray(id)) {
            return res.status(400).json({
                success: false,
                message: 'Valid Service ID is required',
            });
        }
        const { reason } = req.body;
        if (!reason) {
            return res.status(400).json({
                success: false,
                message: 'Rejection reason is required',
            });
        }
        const service = yield serviceService.rejectService(parseInt(id), reason);
        res.status(200).json({
            success: true,
            message: 'Service rejected',
            data: service,
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to reject service',
        });
    }
});
exports.rejectService = rejectService;
const toggleServiceStatus = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        if (!id || Array.isArray(id)) {
            return res.status(400).json({
                success: false,
                message: 'Valid Service ID is required',
            });
        }
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Not authenticated',
            });
        }
        // Get provider ID from user
        const provider = yield prisma_1.default.provider.findUnique({
            where: { userId: req.user.userId },
        });
        if (!provider) {
            return res.status(403).json({
                success: false,
                message: 'Provider profile not found',
            });
        }
        const service = yield serviceService.toggleServiceStatus(parseInt(id), provider.id);
        res.status(200).json({
            success: true,
            message: `Service ${service.isActive ? 'activated' : 'deactivated'} successfully`,
            data: service,
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to toggle service status',
        });
    }
});
exports.toggleServiceStatus = toggleServiceStatus;
const getMyServices = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Not authenticated',
            });
        }
        // Get provider ID from user
        const provider = yield prisma_1.default.provider.findUnique({
            where: { userId: req.user.userId },
        });
        if (!provider) {
            return res.status(403).json({
                success: false,
                message: 'Provider profile not found',
            });
        }
        const services = yield serviceService.getServices({ providerId: provider.id });
        res.status(200).json({
            success: true,
            count: services.length,
            data: services,
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch services',
        });
    }
});
exports.getMyServices = getMyServices;
const getServiceReviews = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        if (!id || Array.isArray(id)) {
            return res.status(400).json({
                success: false,
                message: 'Valid Service ID is required',
            });
        }
        const serviceId = parseInt(id);
        // Get all quality audits for this service
        const reviews = yield prisma_1.default.qualityAudit.findMany({
            where: {
                booking: {
                    serviceId: serviceId,
                },
            },
            include: {
                booking: {
                    include: {
                        consumer: {
                            select: {
                                name: true,
                                profilePhoto: true,
                            },
                        },
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
        // Calculate statistics
        const totalReviews = reviews.length;
        const overallRating = totalReviews > 0
            ? reviews.reduce((sum, r) => sum + r.overallRating, 0) / totalReviews
            : 0;
        const ratingBreakdown = {
            5: reviews.filter(r => r.overallRating === 5).length,
            4: reviews.filter(r => r.overallRating === 4).length,
            3: reviews.filter(r => r.overallRating === 3).length,
            2: reviews.filter(r => r.overallRating === 2).length,
            1: reviews.filter(r => r.overallRating === 1).length,
        };
        res.status(200).json({
            success: true,
            data: {
                overallRating: Math.round(overallRating * 10) / 10,
                totalReviews,
                ratingBreakdown,
                reviews: reviews.map(review => ({
                    id: review.id,
                    consumer: {
                        name: review.booking.consumer.name,
                        photo: review.booking.consumer.profilePhoto,
                    },
                    overallRating: review.overallRating,
                    qualityRating: review.cleanliness,
                    professionalismRating: review.professionalism,
                    punctualityRating: review.timeliness,
                    communicationRating: review.completeness,
                    feedback: review.review,
                    createdAt: review.createdAt,
                })),
            },
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch reviews',
        });
    }
});
exports.getServiceReviews = getServiceReviews;
//# sourceMappingURL=service.controller.js.map