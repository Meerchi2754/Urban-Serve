import prisma from '../config/prisma';

/**
 * Get provider earnings summary
 */
export const getEarningsSummary = async (providerId: number) => {
  // Get all completed bookings
  const completedBookings = await prisma.booking.findMany({
    where: {
      providerId,
      status: 'COMPLETED',
      paymentStatus: 'PAID',
    },
    select: {
      totalAmount: true,
      createdAt: true,
    },
  });

  // Get provider commission rate
  const provider = await prisma.provider.findUnique({
    where: { id: providerId },
    select: { commissionRate: true },
  });

  const commissionRate = provider?.commissionRate || 15;

  // Calculate total earnings
  const totalRevenue = completedBookings.reduce((sum, booking) => sum + booking.totalAmount, 0);
  const platformFee = (totalRevenue * commissionRate) / 100;
  const totalEarnings = totalRevenue - platformFee;

  // Calculate current month earnings
  const currentDate = new Date();
  const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const monthlyBookings = completedBookings.filter(
    (booking) => new Date(booking.createdAt) >= startOfMonth
  );
  const monthlyRevenue = monthlyBookings.reduce((sum, booking) => sum + booking.totalAmount, 0);
  const monthlyPlatformFee = (monthlyRevenue * commissionRate) / 100;
  const monthlyEarnings = monthlyRevenue - monthlyPlatformFee;

  // Get pending withdrawals
  const pendingWithdrawals = await prisma.withdrawalRequest.findMany({
    where: {
      providerId,
      status: {
        in: ['PENDING', 'APPROVED', 'PROCESSING'],
      },
    },
  });

  const pendingAmount = pendingWithdrawals.reduce((sum, req) => sum + req.amount, 0);

  // Calculate available balance
  const completedWithdrawals = await prisma.withdrawalRequest.findMany({
    where: {
      providerId,
      status: 'COMPLETED',
    },
  });

  const withdrawnAmount = completedWithdrawals.reduce((sum, req) => sum + req.amount, 0);
  const availableBalance = totalEarnings - withdrawnAmount - pendingAmount;

  return {
    totalEarnings: Math.round(totalEarnings * 100) / 100,
    monthlyEarnings: Math.round(monthlyEarnings * 100) / 100,
    availableBalance: Math.round(availableBalance * 100) / 100,
    pendingWithdrawals: Math.round(pendingAmount * 100) / 100,
    totalWithdrawn: Math.round(withdrawnAmount * 100) / 100,
    commissionRate,
    totalBookings: completedBookings.length,
  };
};

/**
 * Get earnings breakdown by booking
 */
export const getEarningsBreakdown = async (
  providerId: number,
  page: number = 1,
  limit: number = 10
) => {
  const skip = (page - 1) * limit;

  // Get provider commission rate
  const provider = await prisma.provider.findUnique({
    where: { id: providerId },
    select: { commissionRate: true },
  });

  const commissionRate = provider?.commissionRate || 15;

  // Get completed bookings with details
  const [bookings, total] = await Promise.all([
    prisma.booking.findMany({
      where: {
        providerId,
        status: 'COMPLETED',
        paymentStatus: 'PAID',
      },
      skip,
      take: limit,
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        service: {
          select: {
            title: true,
            category: {
              select: {
                name: true,
              },
            },
          },
        },
        consumer: {
          select: {
            name: true,
          },
        },
      },
    }),
    prisma.booking.count({
      where: {
        providerId,
        status: 'COMPLETED',
        paymentStatus: 'PAID',
      },
    }),
  ]);

  // Calculate earnings for each booking
  const breakdown = bookings.map((booking) => {
    const platformFee = (booking.totalAmount * commissionRate) / 100;
    const earnings = booking.totalAmount - platformFee;

    return {
      bookingId: booking.id,
      serviceTitle: booking.service.title,
      category: booking.service.category.name,
      consumerName: booking.consumer.name,
      date: booking.createdAt,
      totalAmount: booking.totalAmount,
      platformFee: Math.round(platformFee * 100) / 100,
      earnings: Math.round(earnings * 100) / 100,
    };
  });

  return {
    breakdown,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get monthly earnings for chart (last 6 months)
 */
export const getMonthlyEarnings = async (providerId: number) => {
  const currentDate = new Date();
  const sixMonthsAgo = new Date(currentDate.getFullYear(), currentDate.getMonth() - 5, 1);

  // Get provider commission rate
  const provider = await prisma.provider.findUnique({
    where: { id: providerId },
    select: { commissionRate: true },
  });

  const commissionRate = provider?.commissionRate || 15;

  // Get all completed bookings from last 6 months
  const bookings = await prisma.booking.findMany({
    where: {
      providerId,
      status: 'COMPLETED',
      paymentStatus: 'PAID',
      createdAt: {
        gte: sixMonthsAgo,
      },
    },
    select: {
      totalAmount: true,
      createdAt: true,
    },
  });

  // Group by month
  const monthlyData: { [key: string]: number } = {};

  for (let i = 5; i >= 0; i--) {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
    const monthKey = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    monthlyData[monthKey] = 0;
  }

  bookings.forEach((booking) => {
    const date = new Date(booking.createdAt);
    const monthKey = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    if (monthlyData[monthKey] !== undefined) {
      const earnings = booking.totalAmount - (booking.totalAmount * commissionRate) / 100;
      monthlyData[monthKey] += earnings;
    }
  });

  // Convert to array format
  const chartData = Object.entries(monthlyData).map(([month, earnings]) => ({
    month,
    earnings: Math.round(earnings * 100) / 100,
  }));

  return chartData;
};

/**
 * Request withdrawal
 */
export const requestWithdrawal = async (providerId: number, amount: number) => {
  // Validate amount
  if (amount < 500) {
    throw new Error('Minimum withdrawal amount is ₹500');
  }

  // Check if provider has bank account setup
  const provider = await prisma.provider.findUnique({
    where: { id: providerId },
    select: {
      bankAccountNumber: true,
      bankIfscCode: true,
      bankAccountHolderName: true,
    },
  });

  if (!provider?.bankAccountNumber || !provider?.bankIfscCode || !provider?.bankAccountHolderName) {
    throw new Error('Please setup your bank account before requesting withdrawal');
  }

  // Check available balance
  const summary = await getEarningsSummary(providerId);
  if (amount > summary.availableBalance) {
    throw new Error('Insufficient balance for withdrawal');
  }

  // Create withdrawal request
  const withdrawal = await prisma.withdrawalRequest.create({
    data: {
      providerId,
      amount,
      status: 'PENDING',
    },
  });

  return withdrawal;
};

/**
 * Get withdrawal history
 */
export const getWithdrawalHistory = async (
  providerId: number,
  page: number = 1,
  limit: number = 10
) => {
  const skip = (page - 1) * limit;

  const [withdrawals, total] = await Promise.all([
    prisma.withdrawalRequest.findMany({
      where: { providerId },
      skip,
      take: limit,
      orderBy: {
        requestedAt: 'desc',
      },
    }),
    prisma.withdrawalRequest.count({
      where: { providerId },
    }),
  ]);

  return {
    withdrawals,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Update bank account details
 */
export const updateBankAccount = async (
  providerId: number,
  bankDetails: {
    bankAccountNumber: string;
    bankIfscCode: string;
    bankAccountHolderName: string;
    bankName: string;
  }
) => {
  const provider = await prisma.provider.update({
    where: { id: providerId },
    data: {
      bankAccountNumber: bankDetails.bankAccountNumber,
      bankIfscCode: bankDetails.bankIfscCode,
      bankAccountHolderName: bankDetails.bankAccountHolderName,
      bankName: bankDetails.bankName,
    },
  });

  return provider;
};
