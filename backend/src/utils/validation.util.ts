import { z } from 'zod';

// Auth Validation Schemas
export const registerSchema = z.object({
  email: z.string().email('Invalid email format'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['CONSUMER', 'PROVIDER']),
  phoneNumber: z.string().optional(),
  city: z.string().optional(),
  bio: z.string().optional(),
  expertise: z.array(z.string()).optional(),
  serviceAreas: z.array(z.string()).optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
});

// Service Validation Schemas
export const createServiceSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  categoryId: z.number().int().positive('Category ID must be a positive integer'),
  basePrice: z.number().positive('Price must be positive'),
  images: z.array(z.string()).optional(),
  tags: z.array(z.string()).optional(),
  pricingNote: z.string().optional(),
  minBookingHours: z.number().int().positive().optional(),
});

export const updateServiceSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').optional(),
  description: z.string().min(20, 'Description must be at least 20 characters').optional(),
  categoryId: z.number().int().positive('Category ID must be a positive integer').optional(),
  basePrice: z.number().positive('Price must be positive').optional(),
  images: z.array(z.string()).optional(),
  tags: z.array(z.string()).optional(),
  pricingNote: z.string().optional(),
  minBookingHours: z.number().int().positive().optional(),
});

// Booking Validation Schemas
export const createBookingSchema = z.object({
  serviceId: z.number().int().positive(),
  scheduledDate: z.string().datetime(),
  scheduledTime: z.string(),
  smartBriefData: z.object({
    spaceSize: z.string(), // Dynamic based on service category
    requirements: z.array(z.string()),
    serviceHistory: z.string(),
    desiredOutcome: z.string(), // Dynamic based on service category
  }),
  loyaltyPointsUsed: z.number().int().min(0).default(0),
});

// Quality Audit Validation Schema
export const qualityAuditSchema = z.object({
  cleanliness: z.number().int().min(1).max(5),
  timeliness: z.number().int().min(1).max(5),
  professionalism: z.number().int().min(1).max(5),
  completeness: z.number().int().min(1).max(5),
  overallRating: z.number().int().min(1).max(5),
  review: z.string().optional(),
  issueReported: z.boolean().default(false),
  issueType: z.string().optional(),
  issueDescription: z.string().optional(),
});

// Contact Message Schema
export const contactMessageSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  subject: z.string().optional(),
  message: z.string().min(10),
});

// Validation middleware helper
export const validate = (schema: z.ZodSchema) => {
  return (req: any, res: any, next: any) => {
    try {
      const result = schema.safeParse(req.body);
      
      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: result.error.errors.map((e: any) => ({
            field: e.path.join('.'),
            message: e.message,
          })),
        });
      }
      
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: error.errors.map((e: any) => ({
            field: e.path.join('.'),
            message: e.message,
          })),
        });
      }
      next(error);
    }
  };
};
