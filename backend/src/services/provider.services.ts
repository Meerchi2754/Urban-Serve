import prisma from "../config/prisma";

export const updateProvider = async (userId: any, userData: any) => {
  const { name, phonenumber, experience, skill } = userData;
  const { id } = userId;

  const user = await prisma.user.update({
    where: { id },
    data: {
      ...(name && { name }),
      ...(phonenumber && { phoneNumber: phonenumber }),
    },
  });

  //Provider Table Entry
  const providerUpdate = await prisma.provider.update({
    where: {
      userId: id,
    },
    data: {
      ...(experience && { expertise: experience }),
      ...(skill && { skillLevel: skill }),
    },
  });
  return [user, providerUpdate];
};

// Provider Detail Entry
export const initalsizeProviderDetail = async (userId: number) => {
  const initalresponse = await prisma.provider.create({
    data: {
      userId: userId,
    },
  });
  return initalresponse;
};

export const createService = async (userId: number, serviceData: any) => {
  try {
    //GETTING PROVIDER ID USING USERID.
    const service = await prisma.service.create({
      data: {
        providerId: Number(userId),
        ...serviceData,
      },
    });
    return service;
  } catch (error: any) {
    throw new Error(`${error.message}`);
  }
};

export const getProviderDetailId = async (userId: number) => {
  try {
    const response = await prisma.provider.findUnique({
      where: {
        userId: userId,
      },
    });
    return response;
  } catch (error: any) {
    console.log(error.message);
    throw new Error(`${error.message}`);
  }
};

/**
 * Get provider earnings summary
 */
export const getProviderEarningsSummary = async (userId: number) => {
  try {
    const provider = await prisma.provider.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (!provider) {
      throw new Error('Provider not found');
    }

    // Get all completed bookings for this provider
    const completedBookings = await prisma.booking.findMany({
      where: {
        providerId: provider.id,
        status: 'COMPLETED',
      },
      select: {
        totalAmount: true,
        createdAt: true,
      },
    });

    // Calculate total earnings
    const totalEarnings = completedBookings.reduce(
      (sum, booking) => sum + booking.totalAmount,
      0
    );

    // Calculate this month's earnings
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const thisMonthEarnings = completedBookings
      .filter((booking) => new Date(booking.createdAt) >= startOfMonth)
      .reduce((sum, booking) => sum + booking.totalAmount, 0);

    // Calculate last month's earnings
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    const lastMonthEarnings = completedBookings
      .filter(
        (booking) =>
          new Date(booking.createdAt) >= startOfLastMonth &&
          new Date(booking.createdAt) <= endOfLastMonth
      )
      .reduce((sum, booking) => sum + booking.totalAmount, 0);

    // Get pending withdrawals
    const pendingWithdrawals = await prisma.withdrawalRequest.aggregate({
      where: {
        providerId: provider.id,
        status: 'PENDING',
      },
      _sum: {
        amount: true,
      },
    });

    // Get total withdrawn amount
    const totalWithdrawn = await prisma.withdrawalRequest.aggregate({
      where: {
        providerId: provider.id,
        status: 'COMPLETED',
      },
      _sum: {
        amount: true,
      },
    });

    const availableBalance =
      totalEarnings - (totalWithdrawn._sum.amount || 0) - (pendingWithdrawals._sum.amount || 0);

    return {
      totalEarnings,
      availableBalance,
      pendingWithdrawals: pendingWithdrawals._sum.amount || 0,
      thisMonthEarnings,
      lastMonthEarnings,
    };
  } catch (error: any) {
    throw new Error(`Failed to get earnings summary: ${error.message}`);
  }
};

/**
 * Get provider transaction history
 */
export const getProviderTransactions = async (
  userId: number,
  page: number = 1,
  limit: number = 10,
  type?: string
) => {
  try {
    const provider = await prisma.provider.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (!provider) {
      throw new Error('Provider not found');
    }

    const skip = (page - 1) * limit;

    // Get completed bookings as earnings transactions
    const bookings = await prisma.booking.findMany({
      where: {
        providerId: provider.id,
        status: 'COMPLETED',
      },
      include: {
        service: {
          select: {
            title: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      skip,
      take: limit,
    });

    // Transform bookings to transaction format
    const transactions = bookings.map((booking) => ({
      id: booking.id,
      type: 'EARNING',
      amount: booking.totalAmount,
      status: 'COMPLETED',
      description: `Payment received for ${booking.service.title}`,
      createdAt: booking.createdAt,
      booking: {
        id: booking.id,
        service: {
          title: booking.service.title,
        },
      },
    }));

    const total = await prisma.booking.count({
      where: {
        providerId: provider.id,
        status: 'COMPLETED',
      },
    });

    return {
      transactions,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  } catch (error: any) {
    throw new Error(`Failed to get transactions: ${error.message}`);
  }
};

/**
 * Get provider withdrawal requests
 */
export const getProviderWithdrawals = async (
  userId: number,
  page: number = 1,
  limit: number = 10,
  status?: string
) => {
  try {
    const provider = await prisma.provider.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (!provider) {
      throw new Error('Provider not found');
    }

    const skip = (page - 1) * limit;

    const where: any = {
      providerId: provider.id,
    };

    if (status) {
      where.status = status.toUpperCase();
    }

    const withdrawals = await prisma.withdrawalRequest.findMany({
      where,
      orderBy: {
        requestedAt: 'desc',
      },
      skip,
      take: limit,
    });

    const total = await prisma.withdrawalRequest.count({ where });

    return {
      withdrawals,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  } catch (error: any) {
    throw new Error(`Failed to get withdrawals: ${error.message}`);
  }
};

/**
 * Request withdrawal
 */
export const requestWithdrawal = async (userId: number, amount: number) => {
  try {
    const provider = await prisma.provider.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (!provider) {
      throw new Error('Provider not found');
    }

    // Validate minimum amount
    if (amount < 500) {
      throw new Error('Minimum withdrawal amount is ₹500');
    }

    // Get earnings summary to check available balance
    const summary = await getProviderEarningsSummary(userId);

    if (amount > summary.availableBalance) {
      throw new Error('Insufficient balance');
    }

    // Create withdrawal request
    const withdrawal = await prisma.withdrawalRequest.create({
      data: {
        providerId: provider.id,
        amount,
        status: 'PENDING',
        requestedAt: new Date(),
      },
    });

    return withdrawal;
  } catch (error: any) {
    throw new Error(`Failed to request withdrawal: ${error.message}`);
  }
};

/**
 * Get provider bank account
 */
export const getProviderBankAccount = async (userId: number) => {
  try {
    const provider = await prisma.provider.findUnique({
      where: { userId },
      select: {
        id: true,
        bankAccountHolderName: true,
        bankAccountNumber: true,
        bankIfscCode: true,
        bankName: true,
      },
    });

    if (!provider) {
      throw new Error('Provider not found');
    }

    return {
      accountHolderName: provider.bankAccountHolderName,
      accountNumber: provider.bankAccountNumber,
      ifscCode: provider.bankIfscCode,
      bankName: provider.bankName,
    };
  } catch (error: any) {
    throw new Error(`Failed to get bank account: ${error.message}`);
  }
};

/**
 * Update provider bank account
 */
export const updateProviderBankAccount = async (
  userId: number,
  bankDetails: {
    accountHolderName: string;
    accountNumber: string;
    ifscCode: string;
    bankName: string;
  }
) => {
  try {
    const provider = await prisma.provider.update({
      where: { userId },
      data: {
        bankAccountHolderName: bankDetails.accountHolderName,
        bankAccountNumber: bankDetails.accountNumber,
        bankIfscCode: bankDetails.ifscCode,
        bankName: bankDetails.bankName,
      },
    });

    return {
      accountHolderName: provider.bankAccountHolderName,
      accountNumber: provider.bankAccountNumber,
      ifscCode: provider.bankIfscCode,
      bankName: provider.bankName,
    };
  } catch (error: any) {
    throw new Error(`Failed to update bank account: ${error.message}`);
  }
};


/**
 * Get provider profile
 */
export const getProviderProfile = async (userId: number) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        phoneNumber: true,
        city: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    const provider = await prisma.provider.findUnique({
      where: { userId },
      select: {
        id: true,
        bio: true,
        profilePhoto: true,
        skillLevel: true,
        totalServices: true,
        commissionRate: true,
        confidenceScore: true,
        expertise: true,
        serviceAreas: true,
        bankAccountNumber: true,
        bankIfscCode: true,
        bankAccountHolderName: true,
        bankName: true,
      },
    });

    if (!provider) {
      throw new Error('Provider not found');
    }

    return {
      ...user,
      ...provider,
    };
  } catch (error: any) {
    throw new Error(`Failed to get provider profile: ${error.message}`);
  }
};

/**
 * Update provider profile
 */
export const updateProviderProfile = async (
  userId: number,
  profileData: {
    name?: string;
    phoneNumber?: string;
    city?: string;
    bio?: string;
    expertise?: string[];
    serviceAreas?: string[];
    profilePhoto?: string;
  }
) => {
  try {
    const { name, phoneNumber, city, bio, expertise, serviceAreas, profilePhoto } = profileData;

    // Update user table
    const userUpdateData: any = {};
    if (name !== undefined) userUpdateData.name = name;
    if (phoneNumber !== undefined) userUpdateData.phoneNumber = phoneNumber;
    if (city !== undefined) userUpdateData.city = city;

    if (Object.keys(userUpdateData).length > 0) {
      await prisma.user.update({
        where: { id: userId },
        data: userUpdateData,
      });
    }

    // Update provider table
    const providerUpdateData: any = {};
    if (bio !== undefined) providerUpdateData.bio = bio;
    if (expertise !== undefined) providerUpdateData.expertise = expertise;
    if (serviceAreas !== undefined) providerUpdateData.serviceAreas = serviceAreas;
    if (profilePhoto !== undefined) providerUpdateData.profilePhoto = profilePhoto;

    if (Object.keys(providerUpdateData).length > 0) {
      await prisma.provider.update({
        where: { userId },
        data: providerUpdateData,
      });
    }

    // Return updated profile
    return await getProviderProfile(userId);
  } catch (error: any) {
    throw new Error(`Failed to update provider profile: ${error.message}`);
  }
};
