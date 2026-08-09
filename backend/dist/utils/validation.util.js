"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = exports.contactMessageSchema = exports.qualityAuditSchema = exports.createBookingSchema = exports.updateServiceSchema = exports.createServiceSchema = exports.loginSchema = exports.registerSchema = void 0;
const zod_1 = require("zod");
// Auth Validation Schemas
exports.registerSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email format'),
    name: zod_1.z.string().min(2, 'Name must be at least 2 characters'),
    password: zod_1.z.string().min(6, 'Password must be at least 6 characters'),
    role: zod_1.z.enum(['CONSUMER', 'PROVIDER']),
    phoneNumber: zod_1.z.string().optional(),
    city: zod_1.z.string().optional(),
    bio: zod_1.z.string().optional(),
    expertise: zod_1.z.array(zod_1.z.string()).optional(),
    serviceAreas: zod_1.z.array(zod_1.z.string()).optional(),
});
exports.loginSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email format'),
    password: zod_1.z.string().min(1, 'Password is required'),
});
// Service Validation Schemas
exports.createServiceSchema = zod_1.z.object({
    title: zod_1.z.string().min(5, 'Title must be at least 5 characters'),
    description: zod_1.z.string().min(20, 'Description must be at least 20 characters'),
    categoryId: zod_1.z.number().int().positive('Category ID must be a positive integer'),
    basePrice: zod_1.z.number().positive('Price must be positive'),
    images: zod_1.z.array(zod_1.z.string()).optional(),
    tags: zod_1.z.array(zod_1.z.string()).optional(),
    pricingNote: zod_1.z.string().optional(),
    minBookingHours: zod_1.z.number().int().positive().optional(),
});
exports.updateServiceSchema = zod_1.z.object({
    title: zod_1.z.string().min(5, 'Title must be at least 5 characters').optional(),
    description: zod_1.z.string().min(20, 'Description must be at least 20 characters').optional(),
    categoryId: zod_1.z.number().int().positive('Category ID must be a positive integer').optional(),
    basePrice: zod_1.z.number().positive('Price must be positive').optional(),
    images: zod_1.z.array(zod_1.z.string()).optional(),
    tags: zod_1.z.array(zod_1.z.string()).optional(),
    pricingNote: zod_1.z.string().optional(),
    minBookingHours: zod_1.z.number().int().positive().optional(),
});
// Booking Validation Schemas
exports.createBookingSchema = zod_1.z.object({
    serviceId: zod_1.z.number().int().positive(),
    scheduledDate: zod_1.z.string().datetime(),
    scheduledTime: zod_1.z.string(),
    smartBriefData: zod_1.z.object({
        spaceSize: zod_1.z.string(), // Dynamic based on service category
        requirements: zod_1.z.array(zod_1.z.string()),
        serviceHistory: zod_1.z.string(),
        desiredOutcome: zod_1.z.string(), // Dynamic based on service category
    }),
    loyaltyPointsUsed: zod_1.z.number().int().min(0).default(0),
});
// Quality Audit Validation Schema
exports.qualityAuditSchema = zod_1.z.object({
    cleanliness: zod_1.z.number().int().min(1).max(5),
    timeliness: zod_1.z.number().int().min(1).max(5),
    professionalism: zod_1.z.number().int().min(1).max(5),
    completeness: zod_1.z.number().int().min(1).max(5),
    overallRating: zod_1.z.number().int().min(1).max(5),
    review: zod_1.z.string().optional(),
    issueReported: zod_1.z.boolean().default(false),
    issueType: zod_1.z.string().optional(),
    issueDescription: zod_1.z.string().optional(),
});
// Contact Message Schema
exports.contactMessageSchema = zod_1.z.object({
    name: zod_1.z.string().min(2),
    email: zod_1.z.string().email(),
    subject: zod_1.z.string().optional(),
    message: zod_1.z.string().min(10),
});
// Validation middleware helper
const validate = (schema) => {
    return (req, res, next) => {
        try {
            const result = schema.safeParse(req.body);
            if (!result.success) {
                return res.status(400).json({
                    success: false,
                    message: 'Validation failed',
                    errors: result.error.errors.map((e) => ({
                        field: e.path.join('.'),
                        message: e.message,
                    })),
                });
            }
            next();
        }
        catch (error) {
            if (error instanceof zod_1.z.ZodError) {
                return res.status(400).json({
                    success: false,
                    message: 'Validation failed',
                    errors: error.errors.map((e) => ({
                        field: e.path.join('.'),
                        message: e.message,
                    })),
                });
            }
            next(error);
        }
    };
};
exports.validate = validate;
//# sourceMappingURL=validation.util.js.map