import { Response } from 'express';
import { AuthRequest } from '../middleware/middleware';
import * as serviceService from '../services/service.services';
import { createServiceSchema, updateServiceSchema } from '../utils/validation.util';
import prisma from '../config/prisma';

// Import types from service
interface CreateServiceInput {
  title: string;
  description: string;
  categoryId: number;
  basePrice: number;
  images?: string[];
  tags?: string[];
  pricingNote?: string;
  minBookingHours?: number;
}

interface UpdateServiceInput {
  title?: string;
  description?: string;
  categoryId?: number;
  basePrice?: number;
  images?: string[];
  tags?: string[];
  pricingNote?: string;
  minBookingHours?: number;
}

export const createService = async (req: AuthRequest, res: Response) => {
  try {
    const validation = createServiceSchema.safeParse(req.body);
    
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
    const provider = await prisma.provider.findUnique({
      where: { userId: req.user.userId },
    });

    if (!provider) {
      return res.status(403).json({
        success: false,
        message: 'Provider profile not found',
      });
    }

    // Prepare data with proper types
    const serviceData: CreateServiceInput = {
      title: validation.data.title,
      description: validation.data.description,
      categoryId: validation.data.categoryId,
      basePrice: validation.data.basePrice,
    };
    
    if (validation.data.images) serviceData.images = validation.data.images;
    if (validation.data.tags) serviceData.tags = validation.data.tags;
    if (validation.data.pricingNote) serviceData.pricingNote = validation.data.pricingNote;
    if (validation.data.minBookingHours) serviceData.minBookingHours = validation.data.minBookingHours;

    const service = await serviceService.createService(provider.id, serviceData);

    res.status(201).json({
      success: true,
      message: 'Service created successfully. Awaiting approval.',
      data: service,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to create service',
    });
  }
};

export const getServices = async (req: AuthRequest, res: Response) => {
  try {
    const { categoryId, providerId, isApproved, search, minPrice, maxPrice } = req.query;

    const filters: any = {};
    if (categoryId && typeof categoryId === 'string') filters.categoryId = parseInt(categoryId);
    if (providerId && typeof providerId === 'string') filters.providerId = parseInt(providerId);
    if (isApproved !== undefined) filters.isApproved = isApproved === 'true';
    if (search && typeof search === 'string') filters.search = search;
    if (minPrice && typeof minPrice === 'string') filters.minPrice = parseFloat(minPrice);
    if (maxPrice && typeof maxPrice === 'string') filters.maxPrice = parseFloat(maxPrice);

    const services = await serviceService.getServices(filters);

    res.status(200).json({
      success: true,
      count: services.length,
      data: services,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch services',
    });
  }
};

export const getServiceById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    if (!id || Array.isArray(id)) {
      return res.status(400).json({
        success: false,
        message: 'Valid Service ID is required',
      });
    }
    const service = await serviceService.getServiceById(parseInt(id));

    res.status(200).json({
      success: true,
      data: service,
    });
  } catch (error: any) {
    res.status(404).json({
      success: false,
      message: error.message || 'Service not found',
    });
  }
};

export const updateService = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    if (!id || Array.isArray(id)) {
      return res.status(400).json({
        success: false,
        message: 'Valid Service ID is required',
      });
    }
    
    const validation = updateServiceSchema.safeParse(req.body);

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
    const provider = await prisma.provider.findUnique({
      where: { userId: req.user.userId },
    });

    if (!provider) {
      return res.status(403).json({
        success: false,
        message: 'Provider profile not found',
      });
    }

    // Prepare update data with proper types
    const updateData: UpdateServiceInput = {};
    if (validation.data.title !== undefined) updateData.title = validation.data.title;
    if (validation.data.description !== undefined) updateData.description = validation.data.description;
    if (validation.data.categoryId !== undefined) updateData.categoryId = validation.data.categoryId;
    if (validation.data.basePrice !== undefined) updateData.basePrice = validation.data.basePrice;
    if (validation.data.images !== undefined) updateData.images = validation.data.images;
    if (validation.data.tags !== undefined) updateData.tags = validation.data.tags;
    if (validation.data.pricingNote !== undefined) updateData.pricingNote = validation.data.pricingNote;
    if (validation.data.minBookingHours !== undefined) updateData.minBookingHours = validation.data.minBookingHours;

    const service = await serviceService.updateService(parseInt(id), provider.id, updateData);

    res.status(200).json({
      success: true,
      message: 'Service updated successfully. Awaiting re-approval.',
      data: service,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to update service',
    });
  }
};

export const deleteService = async (req: AuthRequest, res: Response) => {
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
    const provider = await prisma.provider.findUnique({
      where: { userId: req.user.userId },
    });

    if (!provider) {
      return res.status(403).json({
        success: false,
        message: 'Provider profile not found',
      });
    }

    const result = await serviceService.deleteService(parseInt(id), provider.id);

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to delete service',
    });
  }
};

export const approveService = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    if (!id || Array.isArray(id)) {
      return res.status(400).json({
        success: false,
        message: 'Valid Service ID is required',
      });
    }
    
    const adminId = req.user?.userId;
    if (!adminId) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    const service = await serviceService.approveService(parseInt(id), adminId);

    res.status(200).json({
      success: true,
      message: 'Service approved successfully',
      data: service,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to approve service',
    });
  }
};

export const rejectService = async (req: AuthRequest, res: Response) => {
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

    const service = await serviceService.rejectService(parseInt(id), reason);

    res.status(200).json({
      success: true,
      message: 'Service rejected',
      data: service,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to reject service',
    });
  }
};

export const toggleServiceStatus = async (req: AuthRequest, res: Response) => {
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
    const provider = await prisma.provider.findUnique({
      where: { userId: req.user.userId },
    });

    if (!provider) {
      return res.status(403).json({
        success: false,
        message: 'Provider profile not found',
      });
    }

    const service = await serviceService.toggleServiceStatus(parseInt(id), provider.id);

    res.status(200).json({
      success: true,
      message: `Service ${service.isActive ? 'activated' : 'deactivated'} successfully`,
      data: service,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to toggle service status',
    });
  }
};

export const getMyServices = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Not authenticated',
      });
    }

    // Get provider ID from user
    const provider = await prisma.provider.findUnique({
      where: { userId: req.user.userId },
    });

    if (!provider) {
      return res.status(403).json({
        success: false,
        message: 'Provider profile not found',
      });
    }

    const services = await serviceService.getServices({ providerId: provider.id });

    res.status(200).json({
      success: true,
      count: services.length,
      data: services,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch services',
    });
  }
};

export const getServiceReviews = async (req: AuthRequest, res: Response) => {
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
    const reviews = await prisma.qualityAudit.findMany({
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
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch reviews',
    });
  }
};
