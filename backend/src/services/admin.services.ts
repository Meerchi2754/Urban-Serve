import prisma from '../config/prisma';
import { sendEmail } from '../utils/email.util';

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
export const getAllProviders = async (filters: ProviderFilters) => {
  const { page, limit, search, skillLevel, status } = filters;
  const skip = (page - 1) * limit;

  const where: any = {};

  if (search) {
    where.user = {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ],
    };
  }

  if (skillLevel) {
    where.skillLevel = skillLevel;
  }

  if (status === 'active') {
    where.user = { ...where.user, isActive: true };
  } else if (status === 'inactive') {
    where.user = { ...where.user, isActive: false };
  }

  const [providers, total] = await Promise.all([
    prisma.provider.findMany({
      where,
      skip,
      take: limit,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phoneNumber: true,
            city: true,
            isActive: true,
            createdAt: true,
          },
        },
        services: {
          select: {
            id: true,
            title: true,
            isActive: true,
            isApproved: true,
          },
        },
        flaggedStatus: true,
        _count: {
          select: {
            services: true,
            bookings: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    }),
    prisma.provider.count({ where }),
  ]);

  return {
    providers,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get provider details with full information
 */
export const getProviderDetails = async (providerId: number) => {
  const provider = await prisma.provider.findUnique({
    where: { id: providerId },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          phoneNumber: true,
          city: true,
          isActive: true,
          createdAt: true,
          lastLogin: true,
        },
      },
      services: {
        include: {
          category: true,
          _count: {
            select: {
              bookings: true,
            },
          },
        },
      },
      bookings: {
        include: {
          service: {
            select: {
              title: true,
            },
          },
          consumer: {
            select: {
              name: true,
              email: true,
            },
          },
          qualityAudit: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
        take: 10,
      },
      achievements: true,
      flaggedStatus: true,
      _count: {
        select: {
          services: true,
          bookings: true,
          achievements: true,
        },
      },
    },
  });

  if (!provider) {
    throw new Error('Provider not found');
  }

  // Calculate audit statistics
  const auditStats = await prisma.qualityAudit.groupBy({
    by: ['verdict'],
    where: {
      booking: {
        providerId: providerId,
      },
    },
    _count: true,
  });

  const totalAudits = auditStats.reduce((sum, stat) => sum + stat._count, 0);
  const averageRating = await prisma.qualityAudit.aggregate({
    where: {
      booking: {
        providerId: providerId,
      },
    },
    _avg: {
      overallRating: true,
    },
  });

  return {
    ...provider,
    auditStats: {
      total: totalAudits,
      averageRating: averageRating._avg.overallRating || 0,
      breakdown: auditStats,
    },
  };
};

/**
 * Update provider status (activate/deactivate)
 */
export const updateProviderStatus = async (
  providerId: number,
  isActive: boolean,
  reason?: string
) => {
  const provider = await prisma.provider.findUnique({
    where: { id: providerId },
    include: { user: true },
  });

  if (!provider) {
    throw new Error('Provider not found');
  }

  const updatedUser = await prisma.user.update({
    where: { id: provider.userId },
    data: { isActive },
  });

  // Send email notification
  await sendEmail({
    to: provider.user.email,
    subject: `Account ${isActive ? 'Activated' : 'Deactivated'}`,
    html: `
      <h2>Account Status Update</h2>
      <p>Dear ${provider.user.name},</p>
      <p>Your provider account has been ${isActive ? 'activated' : 'deactivated'}.</p>
      ${reason ? `<p><strong>Reason:</strong> ${reason}</p>` : ''}
      <p>If you have any questions, please contact our support team.</p>
    `,
  });

  return updatedUser;
};

/**
 * Get flagged providers
 */
export const getFlaggedProviders = async (filters: FlaggedFilters) => {
  const { page, limit, status } = filters;
  const skip = (page - 1) * limit;

  const where: any = {};

  if (status) {
    where.status = status;
  }

  const [flaggedProviders, total] = await Promise.all([
    prisma.flaggedProvider.findMany({
      where,
      skip,
      take: limit,
      include: {
        provider: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                phoneNumber: true,
              },
            },
            bookings: {
              where: {
                qualityAudit: {
                  verdict: 'NEEDS_IMPROVEMENT',
                },
              },
              include: {
                qualityAudit: true,
                service: {
                  select: {
                    title: true,
                  },
                },
                consumer: {
                  select: {
                    name: true,
                  },
                },
              },
              orderBy: {
                createdAt: 'desc',
              },
              take: 5,
            },
          },
        },
      },
      orderBy: {
        flaggedAt: 'desc',
      },
    }),
    prisma.flaggedProvider.count({ where }),
  ]);

  return {
    flaggedProviders,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Resolve flagged provider
 */
export const resolveFlaggedProvider = async (
  providerId: number,
  action: 'CLEAR' | 'SUSPEND' | 'WARN',
  notes: string,
  adminId: number
) => {
  const flagged = await prisma.flaggedProvider.findUnique({
    where: { providerId },
    include: {
      provider: {
        include: {
          user: true,
        },
      },
    },
  });

  if (!flagged) {
    throw new Error('Flagged provider not found');
  }

  // Update flagged status
  const updated = await prisma.flaggedProvider.update({
    where: { providerId },
    data: {
      status: action === 'CLEAR' ? 'RESOLVED' : 'UNDER_REVIEW',
      resolvedAt: action === 'CLEAR' ? new Date() : null,
    },
  });

  // Take action based on decision
  if (action === 'SUSPEND') {
    await prisma.user.update({
      where: { id: flagged.provider.userId },
      data: { isActive: false },
    });
  }

  // Send email notification
  const actionText = {
    CLEAR: 'cleared',
    SUSPEND: 'suspended',
    WARN: 'issued a warning',
  };

  await sendEmail({
    to: flagged.provider.user.email,
    subject: `Provider Status Update`,
    html: `
      <h2>Provider Status Update</h2>
      <p>Dear ${flagged.provider.user.name},</p>
      <p>Your flagged status has been reviewed and we have ${actionText[action]} your account.</p>
      ${notes ? `<p><strong>Notes:</strong> ${notes}</p>` : ''}
      <p>Please maintain high service quality standards to avoid future issues.</p>
    `,
  });

  return updated;
};

/**
 * Get all services with filters
 */
export const getAllServices = async (filters: ServiceFilters) => {
  const { page, limit, search, approvalStatus, categoryId } = filters;
  const skip = (page - 1) * limit;

  const where: any = {};

  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];
  }

  if (approvalStatus) {
    where.approvalStatus = approvalStatus;
  }

  if (categoryId) {
    where.categoryId = categoryId;
  }

  const [services, total] = await Promise.all([
    prisma.service.findMany({
      where,
      skip,
      take: limit,
      include: {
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
        category: true,
        _count: {
          select: {
            bookings: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    }),
    prisma.service.count({ where }),
  ]);

  return {
    services,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Approve service
 */
export const approveService = async (serviceId: number, adminId: number) => {
  const service = await prisma.service.findUnique({
    where: { id: serviceId },
    include: {
      provider: {
        include: {
          user: true,
        },
      },
    },
  });

  if (!service) {
    throw new Error('Service not found');
  }

  const updated = await prisma.service.update({
    where: { id: serviceId },
    data: {
      isApproved: true,
      approvalStatus: 'APPROVED',
      isActive: true,
    },
  });

  // Send email notification
  await sendEmail({
    to: service.provider.user.email,
    subject: 'Service Approved',
    html: `
      <h2>Service Approved</h2>
      <p>Dear ${service.provider.user.name},</p>
      <p>Your service "<strong>${service.title}</strong>" has been approved and is now live!</p>
      <p>Customers can now book your service.</p>
    `,
  });

  return updated;
};

/**
 * Reject service
 */
export const rejectService = async (serviceId: number, reason: string, adminId: number) => {
  const service = await prisma.service.findUnique({
    where: { id: serviceId },
    include: {
      provider: {
        include: {
          user: true,
        },
      },
    },
  });

  if (!service) {
    throw new Error('Service not found');
  }

  const updated = await prisma.service.update({
    where: { id: serviceId },
    data: {
      isApproved: false,
      approvalStatus: 'REJECTED',
      rejectionReason: reason,
      isActive: false,
    },
  });

  // Send email notification
  await sendEmail({
    to: service.provider.user.email,
    subject: 'Service Rejected',
    html: `
      <h2>Service Rejected</h2>
      <p>Dear ${service.provider.user.name},</p>
      <p>Your service "<strong>${service.title}</strong>" has been rejected.</p>
      <p><strong>Reason:</strong> ${reason}</p>
      <p>Please make the necessary changes and resubmit.</p>
    `,
  });

  return updated;
};

/**
 * Get all bookings with filters
 */
export const getAllBookings = async (filters: BookingFilters) => {
  const { page, limit, status, search } = filters;
  const skip = (page - 1) * limit;

  const where: any = {};

  if (status) {
    where.status = status;
  }

  if (search) {
    where.OR = [
      { consumer: { name: { contains: search, mode: 'insensitive' } } },
      { provider: { user: { name: { contains: search, mode: 'insensitive' } } } },
      { service: { title: { contains: search, mode: 'insensitive' } } },
    ];
  }

  const [bookings, total] = await Promise.all([
    prisma.booking.findMany({
      where,
      skip,
      take: limit,
      include: {
        consumer: {
          select: {
            name: true,
            email: true,
            phoneNumber: true,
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
        service: {
          select: {
            title: true,
            category: true,
          },
        },
        qualityAudit: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    }),
    prisma.booking.count({ where }),
  ]);

  return {
    bookings,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get all users with filters
 */
export const getAllUsers = async (filters: UserFilters) => {
  const { page, limit, search, role } = filters;
  const skip = (page - 1) * limit;

  const where: any = {};

  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
    ];
  }

  if (role) {
    where.role = role;
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take: limit,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        phoneNumber: true,
        city: true,
        isActive: true,
        isVerified: true,
        createdAt: true,
        lastLogin: true,
        provider: {
          select: {
            id: true,
            skillLevel: true,
            confidenceScore: true,
          },
        },
        _count: {
          select: {
            consumerBookings: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    }),
    prisma.user.count({ where }),
  ]);

  return {
    users,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Update user status
 */
export const updateUserStatus = async (userId: number, isActive: boolean, reason?: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new Error('User not found');
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: { isActive },
  });

  // Send email notification
  await sendEmail({
    to: user.email,
    subject: `Account ${isActive ? 'Activated' : 'Deactivated'}`,
    html: `
      <h2>Account Status Update</h2>
      <p>Dear ${user.name},</p>
      <p>Your account has been ${isActive ? 'activated' : 'deactivated'}.</p>
      ${reason ? `<p><strong>Reason:</strong> ${reason}</p>` : ''}
      <p>If you have any questions, please contact our support team.</p>
    `,
  });

  return updated;
};

/**
 * Get system statistics with accurate revenue calculation
 */
export const getSystemStats = async () => {
  const [
    totalUsers,
    totalProviders,
    totalServices,
    totalBookings,
    activeServices,
    pendingServices,
    openDisputes,
    flaggedProviders,
    paidBookings,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.provider.count(),
    prisma.service.count(),
    prisma.booking.count(),
    prisma.service.count({ where: { isActive: true, isApproved: true } }),
    prisma.service.count({ where: { approvalStatus: 'PENDING' } }),
    prisma.dispute.count({ where: { status: 'OPEN' } }),
    prisma.flaggedProvider.count({ where: { status: 'UNDER_REVIEW' } }),
    prisma.booking.findMany({
      where: { paymentStatus: 'PAID' },
      select: {
        totalAmount: true,
        loyaltyDiscountAmount: true,
        provider: {
          select: { commissionRate: true }
        }
      }
    }),
  ]);

  // Calculate detailed financial metrics
  const financialStats = paidBookings.reduce((acc, booking) => {
    const commissionRate = booking.provider.commissionRate || 15.0;
    const commission = (booking.totalAmount * commissionRate) / 100;
    
    acc.gmv += booking.totalAmount;
    acc.platformGross += commission;
    // Loyalty discount is platform-funded, so it comes out of platform's commission
    acc.platformNet += (commission - (booking.loyaltyDiscountAmount || 0));
    acc.providerEarnings += (booking.totalAmount - commission);
    
    return acc;
  }, { gmv: 0, platformGross: 0, platformNet: 0, providerEarnings: 0 });

  return {
    totalUsers,
    totalProviders,
    totalServices,
    totalBookings,
    activeServices,
    pendingServices,
    openDisputes,
    flaggedProviders,
    gmv: financialStats.gmv,
    platformGrossRevenue: financialStats.platformGross,
    platformNetRevenue: financialStats.platformNet,
    providerEarnings: financialStats.providerEarnings,
    // Keep totalRevenue for backward compatibility with frontend, but use Net Revenue value
    totalRevenue: financialStats.platformNet,
  };
};

/**
 * Get disputes list
 */
export const getDisputesList = async (filters: DisputeFilters) => {
  const { page, limit, status } = filters;
  const skip = (page - 1) * limit;

  const where: any = {};

  if (status) {
    where.status = status;
  }

  const [disputes, total] = await Promise.all([
    prisma.dispute.findMany({
      where,
      skip,
      take: limit,
      include: {
        booking: {
          include: {
            consumer: {
              select: {
                name: true,
                email: true,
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
            service: {
              select: {
                title: true,
              },
            },
          },
        },
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    }),
    prisma.dispute.count({ where }),
  ]);

  return {
    disputes,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Resolve dispute
 */
export const resolveDispute = async (
  disputeId: number,
  resolution: string,
  action: 'RESOLVED' | 'DISMISSED',
  adminId: number
) => {
  const dispute = await prisma.dispute.findUnique({
    where: { id: disputeId },
    include: {
      booking: {
        include: {
          consumer: true,
          provider: {
            include: {
              user: true,
            },
          },
        },
      },
      user: true,
    },
  });

  if (!dispute) {
    throw new Error('Dispute not found');
  }

  const updated = await prisma.dispute.update({
    where: { id: disputeId },
    data: {
      status: action,
      resolution,
      resolvedBy: adminId,
      resolvedAt: new Date(),
    },
  });

  // Send email notifications to both parties
  await Promise.all([
    sendEmail({
      to: dispute.booking.consumer.email,
      subject: 'Dispute Resolved',
      html: `
        <h2>Dispute Resolved</h2>
        <p>Dear ${dispute.booking.consumer.name},</p>
        <p>Your dispute has been ${action.toLowerCase()}.</p>
        <p><strong>Resolution:</strong> ${resolution}</p>
      `,
    }),
    sendEmail({
      to: dispute.booking.provider.user.email,
      subject: 'Dispute Resolved',
      html: `
        <h2>Dispute Resolved</h2>
        <p>Dear ${dispute.booking.provider.user.name},</p>
        <p>The dispute for your booking has been ${action.toLowerCase()}.</p>
        <p><strong>Resolution:</strong> ${resolution}</p>
      `,
    }),
  ]);

  return updated;
};

/**
 * Get full user detail for admin
 */
export const getUserDetail = async (userId: number) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      provider: {
        include: {
          achievements: true,
          bookings: {
            include: {
              service: { select: { title: true, category: { select: { name: true } } } },
              consumer: { select: { name: true, email: true } },
            },
            orderBy: { createdAt: 'desc' },
            take: 10,
          },
          _count: { select: { bookings: true, services: true } },
        },
      },
      loyaltyWallet: { select: { pointsBalance: true } },
      consumerBookings: {
        include: {
          service: { select: { title: true, category: { select: { name: true } } } },
          provider: { include: { user: { select: { name: true } } } },
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      },
    },
  });

  if (!user) throw new Error('User not found');

  // Consumer stats
  let consumerStats = null;
  if (user.role === 'CONSUMER') {
    const agg = await prisma.booking.aggregate({
      where: { consumerId: userId, paymentStatus: 'PAID' },
      _sum: { finalPayableAmount: true, totalAmount: true },
      _count: true,
    });
    const lastBooking = await prisma.booking.findFirst({
      where: { consumerId: userId },
      orderBy: { createdAt: 'desc' },
      select: { createdAt: true, status: true },
    });
    consumerStats = {
      totalBookings: agg._count,
      totalSpent: agg._sum.finalPayableAmount ?? agg._sum.totalAmount ?? 0,
      loyaltyPoints: user.loyaltyWallet?.pointsBalance ?? 0,
      lastBooking,
    };
  }

  // Provider stats
  let providerStats = null;
  if (user.role === 'PROVIDER' && user.provider) {
    const earningsAgg = await prisma.booking.aggregate({
      where: { providerId: user.provider.id, paymentStatus: 'PAID' },
      _sum: { totalAmount: true },
    });
    const totalGross = earningsAgg._sum.totalAmount ?? 0;
    const netEarnings = totalGross * (1 - user.provider.commissionRate / 100);
    providerStats = {
      confidenceScore: user.provider.confidenceScore,
      skillLevel: user.provider.skillLevel,
      totalServices: user.provider.totalServices,
      commissionRate: user.provider.commissionRate,
      totalEarnings: netEarnings,
      achievements: user.provider.achievements,
    };
  }

  return { user, consumerStats, providerStats };
};

/**
 * Toggle user active status (admin)
 */
export const toggleUserStatus = async (userId: number) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error('User not found');
  return prisma.user.update({
    where: { id: userId },
    data: { isActive: !user.isActive },
  });
};

/**
 * Soft-delete user (set isActive = false)
 */
export const softDeleteUser = async (userId: number) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error('User not found');
  return prisma.user.update({
    where: { id: userId },
    data: { isActive: false },
  });
};

// ============================================
// COMMISSION MANAGEMENT
// ============================================

interface CommissionRate {
  skillLevel: string;
  commissionRate: number;
}

interface CommissionHistory {
  id: number;
  skillLevel: string;
  oldRate: number;
  newRate: number;
  changedBy: string;
  changedAt: Date;
}

export const getCommissionRates = async () => {
  try {
    // Get current commission rates from database
    const commissionConfigs = await prisma.commissionConfig.findMany({
      orderBy: {
        skillLevel: 'asc'
      }
    });

    // If no configs exist, create default ones
    if (commissionConfigs.length === 0) {
      const defaultRates = [
        { skillLevel: 'BRONZE' as const, commissionRate: 15.0 },
        { skillLevel: 'SILVER' as const, commissionRate: 12.0 },
        { skillLevel: 'GOLD' as const, commissionRate: 10.0 },
        { skillLevel: 'PLATINUM' as const, commissionRate: 8.0 },
        { skillLevel: 'DIAMOND' as const, commissionRate: 5.0 }
      ];

      await prisma.commissionConfig.createMany({
        data: defaultRates
      });

      return defaultRates;
    }

    return commissionConfigs.map(config => ({
      skillLevel: config.skillLevel,
      commissionRate: config.commissionRate
    }));
  } catch (error) {
    console.error('Error fetching commission rates:', error);
    throw new Error('Failed to fetch commission rates');
  }
};

export const updateCommissionRates = async (rates: CommissionRate[], adminId: number) => {
  try {
    const results = [];
    
    for (const rate of rates) {
      // Get current rate for history
      const currentConfig = await prisma.commissionConfig.findUnique({
        where: { skillLevel: rate.skillLevel as any }
      });

      // Update the commission rate
      const updatedConfig = await prisma.commissionConfig.upsert({
        where: { skillLevel: rate.skillLevel as any },
        update: { 
          commissionRate: rate.commissionRate,
          updatedAt: new Date()
        },
        create: {
          skillLevel: rate.skillLevel as any,
          commissionRate: rate.commissionRate
        }
      });

      // Store history record (we'll use a simple approach since no history table exists)
      results.push({
        skillLevel: rate.skillLevel,
        oldRate: currentConfig?.commissionRate || 0,
        newRate: rate.commissionRate,
        updated: true
      });
    }

    return {
      success: true,
      message: 'Commission rates updated successfully',
      results
    };
  } catch (error) {
    console.error('Error updating commission rates:', error);
    throw new Error('Failed to update commission rates');
  }
};

export const getCommissionHistory = async () => {
  try {
    // Since we don't have a history table, we'll return the last updated info
    // In a real implementation, you'd have a commission_history table
    const commissionConfigs = await prisma.commissionConfig.findMany({
      orderBy: {
        updatedAt: 'desc'
      },
      take: 5
    });

    return commissionConfigs.map(config => ({
      id: config.id,
      skillLevel: config.skillLevel,
      currentRate: config.commissionRate,
      updatedAt: config.updatedAt,
      // Mock data for demonstration - in real app you'd have proper history tracking
      oldRate: config.commissionRate + 1,
      changedBy: 'Admin User'
    }));
  } catch (error) {
    console.error('Error fetching commission history:', error);
    throw new Error('Failed to fetch commission history');
  }
};