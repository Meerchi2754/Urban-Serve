import prisma from '../config/prisma';
import { uploadToCloudinary, deleteFromCloudinary } from '../utils/cloudinary.util';
import { calculateConfidenceScore } from '../utils/confidence-score.util';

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

export const createService = async (providerId: number, data: CreateServiceInput) => {
  const { title, description, categoryId, basePrice, images, tags, pricingNote, minBookingHours } = data;

  // Verify category exists
  const category = await prisma.category.findUnique({
    where: { id: categoryId },
  });

  if (!category) {
    throw new Error('Category not found');
  }

  // Create service
  const service = await prisma.service.create({
    data: {
      title,
      description,
      categoryId,
      providerId,
      basePrice,
      images: images ?? [],
      tags: tags ?? [],
      pricingNote: pricingNote ?? null,
      minBookingHours: minBookingHours ?? 24,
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
};

export const getServices = async (filters?: {
  categoryId?: number;
  providerId?: number;
  isApproved?: boolean;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
}) => {
  const where: any = {};

  if (filters?.categoryId) where.categoryId = filters.categoryId;
  if (filters?.providerId) where.providerId = filters.providerId;
  if (filters?.isApproved !== undefined) where.isApproved = filters.isApproved;
  if (filters?.search) {
    where.OR = [
      { title: { contains: filters.search, mode: 'insensitive' } },
      { description: { contains: filters.search, mode: 'insensitive' } },
    ];
  }
  if (filters?.minPrice || filters?.maxPrice) {
    where.basePrice = {};
    if (filters.minPrice) where.basePrice.gte = filters.minPrice;
    if (filters.maxPrice) where.basePrice.lte = filters.maxPrice;
  }

  const services = await prisma.service.findMany({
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
};

export const getServiceById = async (serviceId: number) => {
  const service = await prisma.service.findUnique({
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
};

export const updateService = async (
  serviceId: number,
  providerId: number,
  data: UpdateServiceInput
) => {
  // Verify service belongs to provider
  const service = await prisma.service.findUnique({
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
    const category = await prisma.category.findUnique({
      where: { id: data.categoryId },
    });
    if (!category) {
      throw new Error('Category not found');
    }
  }

  // Build update data object properly
  const updateData: any = {
    isApproved: false, // Reset approval when service is updated
  };
  
  if (data.title !== undefined) updateData.title = data.title;
  if (data.description !== undefined) updateData.description = data.description;
  if (data.categoryId !== undefined) updateData.categoryId = data.categoryId;
  if (data.basePrice !== undefined) updateData.basePrice = data.basePrice;
  if (data.images !== undefined) updateData.images = data.images;
  if (data.tags !== undefined) updateData.tags = data.tags;
  if (data.pricingNote !== undefined) updateData.pricingNote = data.pricingNote;
  if (data.minBookingHours !== undefined) updateData.minBookingHours = data.minBookingHours;

  const updatedService = await prisma.service.update({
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
};

export const deleteService = async (serviceId: number, providerId: number) => {
  const service = await prisma.service.findUnique({
    where: { id: serviceId },
  });

  if (!service) {
    throw new Error('Service not found');
  }

  if (service.providerId !== providerId) {
    throw new Error('Unauthorized to delete this service');
  }

  // Check if service has active bookings
  const activeBookings = await prisma.booking.count({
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

  await prisma.service.delete({
    where: { id: serviceId },
  });

  return { message: 'Service deleted successfully' };
};

// Sub-admin/Admin functions
export const approveService = async (serviceId: number, adminId: number) => {
  const service = await prisma.service.findUnique({
    where: { id: serviceId },
  });

  if (!service) {
    throw new Error('Service not found');
  }

  // Prevent duplicate approval
  if (service.isApproved) {
    throw new Error('Service is already approved');
  }

  const updatedService = await prisma.service.update({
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
};

export const rejectService = async (serviceId: number, reason: string) => {
  const service = await prisma.service.findUnique({
    where: { id: serviceId },
  });

  if (!service) {
    throw new Error('Service not found');
  }

  // Prevent rejecting already approved service
  if (service.isApproved) {
    throw new Error('Cannot reject an already approved service');
  }

  const updatedService = await prisma.service.update({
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
};

export const toggleServiceStatus = async (serviceId: number, providerId: number) => {
  const service = await prisma.service.findUnique({
    where: { id: serviceId },
  });

  if (!service) {
    throw new Error('Service not found');
  }

  if (service.providerId !== providerId) {
    throw new Error('Unauthorized');
  }

  const updatedService = await prisma.service.update({
    where: { id: serviceId },
    data: {
      isActive: !service.isActive,
    },
  });

  return updatedService;
};

export const adminToggleServiceVisibility = async (serviceId: number) => {
  const service = await prisma.service.findUnique({
    where: { id: serviceId },
  });

  if (!service) {
    throw new Error('Service not found');
  }

  const updatedService = await prisma.service.update({
    where: { id: serviceId },
    data: { isActive: !service.isActive },
  });

  return updatedService;
};
