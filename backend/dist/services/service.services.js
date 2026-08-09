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
exports.adminToggleServiceVisibility = exports.toggleServiceStatus = exports.rejectService = exports.approveService = exports.deleteService = exports.updateService = exports.getServiceById = exports.getServices = exports.createService = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
const createService = (providerId, data) => __awaiter(void 0, void 0, void 0, function* () {
    const { title, description, categoryId, basePrice, images, tags, pricingNote, minBookingHours } = data;
    // Verify category exists
    const category = yield prisma_1.default.category.findUnique({
        where: { id: categoryId },
    });
    if (!category) {
        throw new Error('Category not found');
    }
    // Create service
    const service = yield prisma_1.default.service.create({
        data: {
            title,
            description,
            categoryId,
            providerId,
            basePrice,
            images: images !== null && images !== void 0 ? images : [],
            tags: tags !== null && tags !== void 0 ? tags : [],
            pricingNote: pricingNote !== null && pricingNote !== void 0 ? pricingNote : null,
            minBookingHours: minBookingHours !== null && minBookingHours !== void 0 ? minBookingHours : 24,
            isApproved: false,
            isActive: true,
        },
        include: {
            category: true,
            provider: {
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                        },
                    },
                },
            },
        },
    });
    return service;
});
exports.createService = createService;
const getServices = (filters) => __awaiter(void 0, void 0, void 0, function* () {
    const where = {};
    if (filters === null || filters === void 0 ? void 0 : filters.categoryId)
        where.categoryId = filters.categoryId;
    if (filters === null || filters === void 0 ? void 0 : filters.providerId)
        where.providerId = filters.providerId;
    if ((filters === null || filters === void 0 ? void 0 : filters.isApproved) !== undefined)
        where.isApproved = filters.isApproved;
    if (filters === null || filters === void 0 ? void 0 : filters.search) {
        where.OR = [
            { title: { contains: filters.search, mode: 'insensitive' } },
            { description: { contains: filters.search, mode: 'insensitive' } },
        ];
    }
    if ((filters === null || filters === void 0 ? void 0 : filters.minPrice) || (filters === null || filters === void 0 ? void 0 : filters.maxPrice)) {
        where.basePrice = {};
        if (filters.minPrice)
            where.basePrice.gte = filters.minPrice;
        if (filters.maxPrice)
            where.basePrice.lte = filters.maxPrice;
    }
    const services = yield prisma_1.default.service.findMany({
        where,
        include: {
            category: true,
            provider: {
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            city: true,
                        },
                    },
                },
            },
            _count: {
                select: {
                    bookings: true,
                },
            },
        },
        orderBy: {
            createdAt: 'desc',
        },
    });
    return services;
});
exports.getServices = getServices;
const getServiceById = (serviceId) => __awaiter(void 0, void 0, void 0, function* () {
    const service = yield prisma_1.default.service.findUnique({
        where: { id: serviceId },
        include: {
            category: true,
            provider: {
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            phoneNumber: true,
                            city: true,
                        },
                    },
                },
            },
            _count: {
                select: {
                    bookings: true,
                },
            },
        },
    });
    if (!service) {
        throw new Error('Service not found');
    }
    return service;
});
exports.getServiceById = getServiceById;
const updateService = (serviceId, providerId, data) => __awaiter(void 0, void 0, void 0, function* () {
    // Verify service belongs to provider
    const service = yield prisma_1.default.service.findUnique({
        where: { id: serviceId },
    });
    if (!service) {
        throw new Error('Service not found');
    }
    if (service.providerId !== providerId) {
        throw new Error('Unauthorized to update this service');
    }
    // If updating category, verify it exists
    if (data.categoryId) {
        const category = yield prisma_1.default.category.findUnique({
            where: { id: data.categoryId },
        });
        if (!category) {
            throw new Error('Category not found');
        }
    }
    // Build update data object properly
    const updateData = {
        isApproved: false, // Reset approval when service is updated
    };
    if (data.title !== undefined)
        updateData.title = data.title;
    if (data.description !== undefined)
        updateData.description = data.description;
    if (data.categoryId !== undefined)
        updateData.categoryId = data.categoryId;
    if (data.basePrice !== undefined)
        updateData.basePrice = data.basePrice;
    if (data.images !== undefined)
        updateData.images = data.images;
    if (data.tags !== undefined)
        updateData.tags = data.tags;
    if (data.pricingNote !== undefined)
        updateData.pricingNote = data.pricingNote;
    if (data.minBookingHours !== undefined)
        updateData.minBookingHours = data.minBookingHours;
    const updatedService = yield prisma_1.default.service.update({
        where: { id: serviceId },
        data: updateData,
        include: {
            category: true,
            provider: {
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                        },
                    },
                },
            },
        },
    });
    return updatedService;
});
exports.updateService = updateService;
const deleteService = (serviceId, providerId) => __awaiter(void 0, void 0, void 0, function* () {
    const service = yield prisma_1.default.service.findUnique({
        where: { id: serviceId },
    });
    if (!service) {
        throw new Error('Service not found');
    }
    if (service.providerId !== providerId) {
        throw new Error('Unauthorized to delete this service');
    }
    // Check if service has active bookings
    const activeBookings = yield prisma_1.default.booking.count({
        where: {
            serviceId,
            status: {
                in: ['PENDING', 'ACCEPTED', 'IN_PROGRESS'],
            },
        },
    });
    if (activeBookings > 0) {
        throw new Error('Cannot delete service with active bookings');
    }
    yield prisma_1.default.service.delete({
        where: { id: serviceId },
    });
    return { message: 'Service deleted successfully' };
});
exports.deleteService = deleteService;
// Sub-admin/Admin functions
const approveService = (serviceId, adminId) => __awaiter(void 0, void 0, void 0, function* () {
    const service = yield prisma_1.default.service.findUnique({
        where: { id: serviceId },
    });
    if (!service) {
        throw new Error('Service not found');
    }
    // Prevent duplicate approval
    if (service.isApproved) {
        throw new Error('Service is already approved');
    }
    const updatedService = yield prisma_1.default.service.update({
        where: { id: serviceId },
        data: {
            isApproved: true,
            isActive: true, // Activate service when approved
            approvalStatus: 'APPROVED',
        },
        include: {
            category: true,
            provider: {
                include: {
                    user: true,
                },
            },
        },
    });
    // TODO: Send email notification to provider
    return updatedService;
});
exports.approveService = approveService;
const rejectService = (serviceId, reason) => __awaiter(void 0, void 0, void 0, function* () {
    const service = yield prisma_1.default.service.findUnique({
        where: { id: serviceId },
    });
    if (!service) {
        throw new Error('Service not found');
    }
    // Prevent rejecting already approved service
    if (service.isApproved) {
        throw new Error('Cannot reject an already approved service');
    }
    const updatedService = yield prisma_1.default.service.update({
        where: { id: serviceId },
        data: {
            isApproved: false,
            isActive: false,
            approvalStatus: 'REJECTED',
            rejectionReason: reason,
        },
    });
    // TODO: Send email notification to provider with rejection reason
    return updatedService;
});
exports.rejectService = rejectService;
const toggleServiceStatus = (serviceId, providerId) => __awaiter(void 0, void 0, void 0, function* () {
    const service = yield prisma_1.default.service.findUnique({
        where: { id: serviceId },
    });
    if (!service) {
        throw new Error('Service not found');
    }
    if (service.providerId !== providerId) {
        throw new Error('Unauthorized');
    }
    const updatedService = yield prisma_1.default.service.update({
        where: { id: serviceId },
        data: {
            isActive: !service.isActive,
        },
    });
    return updatedService;
});
exports.toggleServiceStatus = toggleServiceStatus;
const adminToggleServiceVisibility = (serviceId) => __awaiter(void 0, void 0, void 0, function* () {
    const service = yield prisma_1.default.service.findUnique({
        where: { id: serviceId },
    });
    if (!service) {
        throw new Error('Service not found');
    }
    const updatedService = yield prisma_1.default.service.update({
        where: { id: serviceId },
        data: { isActive: !service.isActive },
    });
    return updatedService;
});
exports.adminToggleServiceVisibility = adminToggleServiceVisibility;
//# sourceMappingURL=service.services.js.map