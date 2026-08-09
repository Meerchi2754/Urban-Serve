import prisma from '../config/prisma';

/**
 * Analytics Services
 * Provides data for charts and reports
 */

/**
 * Get revenue trend data
 */
export const getRevenueTrend = async (months: number = 12) => {
  const revenueTrend = [];
  
  for (let i = months - 1; i >= 0; i--) {
    const monthStart = new Date();
    monthStart.setMonth(monthStart.getMonth() - i);
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const monthEnd = new Date(monthStart);
    monthEnd.setMonth(monthEnd.getMonth() + 1);

    const monthBookings = await prisma.booking.findMany({
      where: {
        status: 'COMPLETED',
        paymentStatus: 'PAID',
        updatedAt: {
          gte: monthStart,
          lt: monthEnd,
        },
      },
      include: {
        provider: {
          select: {
            commissionRate: true,
          },
        },
      },
    });

    const monthRevenue = monthBookings.reduce((sum, booking) => {
      const commission = booking.totalAmount * (booking.provider.commissionRate / 100);
      return sum + commission;
    }, 0);

    revenueTrend.push({
      month: monthStart.toLocaleString('default', { month: 'short' }),
      revenue: Math.round(monthRevenue * 100) / 100,
    });
  }

  return revenueTrend;
};

/**
 * Get bookings trend data
 */
export const getBookingsTrend = async (months: number = 6) => {
  const bookingsTrend = [];
  
  for (let i = months - 1; i >= 0; i--) {
    const monthStart = new Date();
    monthStart.setMonth(monthStart.getMonth() - i);
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const monthEnd = new Date(monthStart);
    monthEnd.setMonth(monthEnd.getMonth() + 1);

    const monthBookingsCount = await prisma.booking.count({
      where: {
        createdAt: {
          gte: monthStart,
          lt: monthEnd,
        },
      },
    });

    bookingsTrend.push({
      month: monthStart.toLocaleString('default', { month: 'short' }),
      bookings: monthBookingsCount,
    });
  }

  return bookingsTrend;
};

/**
 * Get top services by bookings
 */
export const getTopServices = async (limit: number = 5) => {
  const topServices = await prisma.service.findMany({
    where: {
      isActive: true,
      isApproved: true,
    },
    include: {
      bookings: {
        where: {
          status: 'COMPLETED',
        },
      },
      _count: {
        select: {
          bookings: true,
        },
      },
    },
    orderBy: {
      bookings: {
        _count: 'desc',
      },
    },
    take: limit,
  });

  return topServices.map((service) => {
    const revenue = service.bookings.reduce((sum, booking) => sum + booking.totalAmount, 0);
    return {
      id: service.id,
      title: service.title,
      bookings: service._count.bookings,
      revenue: Math.round(revenue * 100) / 100,
    };
  });
};

/**
 * Get top providers by earnings
 */
export const getTopProviders = async (limit: number = 5) => {
  const providers = await prisma.provider.findMany({
    include: {
      user: {
        select: {
          name: true,
        },
      },
      bookings: {
        where: {
          status: 'COMPLETED',
          paymentStatus: 'PAID',
        },
      },
    },
  });

  const providersWithEarnings = providers.map((provider) => {
    const earnings = provider.bookings.reduce((sum, booking) => {
      const providerEarning = booking.totalAmount * (1 - provider.commissionRate / 100);
      return sum + providerEarning;
    }, 0);

    return {
      id: provider.id,
      name: provider.user.name,
      earnings: Math.round(earnings * 100) / 100,
      rating: provider.confidenceScore,
    };
  });

  return providersWithEarnings
    .sort((a, b) => b.earnings - a.earnings)
    .slice(0, limit);
};

/**
 * Get recent alerts (disputes and flagged providers)
 */
export const getRecentAlerts = async (limit: number = 5) => {
  // Get recent disputes
  const recentDisputes = await prisma.dispute.findMany({
    where: {
      status: {
        in: ['OPEN', 'UNDER_REVIEW'],
      },
    },
    take: Math.ceil(limit / 2),
    orderBy: {
      createdAt: 'desc',
    },
    include: {
      booking: {
        include: {
          service: {
            select: {
              title: true,
            },
          },
        },
      },
    },
  });

  // Get flagged providers
  const flaggedProviders = await prisma.flaggedProvider.findMany({
    where: {
      status: 'UNDER_REVIEW',
    },
    take: Math.ceil(limit / 2),
    include: {
      provider: {
        include: {
          user: {
            select: {
              name: true,
            },
          },
        },
      },
    },
  });

  const alerts = [
    ...recentDisputes.map((dispute) => ({
      id: dispute.id,
      type: 'dispute' as const,
      message: `Dispute raised for ${dispute.booking.service.title}`,
      timestamp: dispute.createdAt.toISOString(),
      severity: 'high' as const,
    })),
    ...flaggedProviders.map((flagged) => ({
      id: flagged.id,
      type: 'flagged_provider' as const,
      message: `Provider ${flagged.provider.user.name} flagged for quality issues`,
      timestamp: flagged.flaggedAt.toISOString(),
      severity: 'medium' as const,
    })),
  ];

  return alerts
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, limit);
};
