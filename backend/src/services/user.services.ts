import prisma from '../config/prisma';
import bcrypt from 'bcryptjs';

interface UpdateProfileData {
  name?: string;
  phoneNumber?: string;
  city?: string;
}

export class UserService {
  /**
   * Get user profile by ID
   */
  static async getUserProfile(userId: number) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        phoneNumber: true,
        city: true,
        profilePhoto: true,
        role: true,
        isActive: true,
        isVerified: true,
        createdAt: true,
        updatedAt: true,
        provider: {
          select: {
            id: true,
            profilePhoto: true,
            bio: true,
            skillLevel: true,
            confidenceScore: true,
          },
        },
        loyaltyWallet: {
          select: {
            id: true,
            pointsBalance: true,
          },
        },
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    return user;
  }

  /**
   * Update user profile
   */
  static async updateUserProfile(userId: number, data: UpdateProfileData) {
    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.phoneNumber && { phoneNumber: data.phoneNumber }),
        ...(data.city && { city: data.city }),
      },
      select: {
        id: true,
        email: true,
        name: true,
        phoneNumber: true,
        city: true,
        role: true,
        isActive: true,
        updatedAt: true,
      },
    });

    return user;
  }

  /**
   * Update profile photo (for all users)
   */
  static async updateProfilePhoto(userId: number, photoUrl: string | null) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { provider: true },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Update user profile photo (for all users)
    await prisma.user.update({
      where: { id: userId },
      data: { profilePhoto: photoUrl },
    });

    // Also update provider profile photo if user is a provider
    if (user.role === 'PROVIDER' && user.provider) {
      await prisma.provider.update({
        where: { userId },
        data: { profilePhoto: photoUrl },
      });
    }

    return { photoUrl };
  }

  /**
   * Change user password
   */
  static async changePassword(
    userId: number,
    currentPassword: string,
    newPassword: string
  ) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Verify current password
    const isPasswordValid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isPasswordValid) {
      throw new Error('Current password is incorrect');
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash: hashedPassword },
    });

    return true;
  }

  /**
   * Deactivate user account
   */
  static async deactivateAccount(userId: number) {
    await prisma.user.update({
      where: { id: userId },
      data: { isActive: false },
    });

    return true;
  }
}

// Legacy export for backward compatibility
export const updateService = async (userId: any, userData: any) => {
  const { name, phoneNumber, city } = userData;
  const { id } = userId;
  
  return UserService.updateUserProfile(id, {
    name,
    phoneNumber,
    city,
  });
};
