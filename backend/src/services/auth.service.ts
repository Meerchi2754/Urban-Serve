import bcrypt from 'bcryptjs';
import prisma from '../config/prisma';
import { generateToken, generateRefreshToken } from '../utils/jwt.util';
import { sendEmail, emailTemplates } from '../utils/email.util';

interface RegisterData {
  email: string;
  name: string;
  password: string;
  role: 'CONSUMER' | 'PROVIDER';
  phoneNumber?: string;
  city?: string;
  bio?: string;
  expertise?: string[];
  serviceAreas?: string[];
}

interface LoginResponse {
  user: {
    id: number;
    email: string;
    name: string;
    role: string;
    isVerified: boolean;
    isActive: boolean;
    profilePhoto?: string | null;
  };
  token: string;
  refreshToken: string;
}

/**
 * Register a new user (Consumer or Provider)
 */
export const registerUser = async (data: RegisterData): Promise<LoginResponse> => {
  // Check if user already exists
  const existingUser = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (existingUser) {
    throw new Error('User with this email already exists');
  }

  // Hash password
  const passwordHash = await bcrypt.hash(data.password, 10);

  // Create user with transaction
  const result = await prisma.$transaction(async (tx: any) => {
    // Create user
    const user = await tx.user.create({
      data: {
        email: data.email,
        name: data.name,
        passwordHash,
        role: data.role,
        phoneNumber: data.phoneNumber || null,
        city: data.city || null,
        isActive: true,
        isVerified: false, // Email verification required
      },
    });

    // If provider, create provider profile
    if (data.role === 'PROVIDER') {
      await tx.provider.create({
        data: {
          userId: user.id,
          bio: data.bio || '',
          expertise: data.expertise || [],
          serviceAreas: data.serviceAreas || [],
          skillLevel: 'BRONZE',
          commissionRate: 15.0, // Default Bronze rate
        },
      });
    }

    // If consumer, create loyalty wallet
    if (data.role === 'CONSUMER') {
      await tx.loyaltyWallet.create({
        data: {
          consumerId: user.id,
          pointsBalance: 0,
        },
      });
    }

    return user;
  });

  // Send welcome email
  try {
    await sendEmail({
      to: result.email,
      subject: 'Welcome to Urban Rozgar!',
      html: emailTemplates.welcome(result.name),
    });
  } catch (error) {
    console.error('Failed to send welcome email:', error);
  }

  // Generate tokens
  const token = generateToken({
    userId: result.id,
    email: result.email,
    role: result.role,
  });

  const refreshToken = generateRefreshToken({
    userId: result.id,
    email: result.email,
    role: result.role,
  });

  return {
    user: {
      id: result.id,
      email: result.email,
      name: result.name,
      role: result.role,
      isVerified: result.isVerified,
      isActive: result.isActive,
      profilePhoto: result.profilePhoto,
    },
    token,
    refreshToken,
  };
};

/**
 * Login user (all roles use same endpoint)
 */
export const loginUser = async (
  email: string,
  password: string
): Promise<LoginResponse> => {
  // Find user
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    throw new Error('Invalid email or password');
  }

  // Check if account is active
  if (!user.isActive) {
    throw new Error('Your account has been deactivated. Please contact support.');
  }

  // Verify password
  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

  if (!isPasswordValid) {
    throw new Error('Invalid email or password');
  }

  // Update last login
  await prisma.user.update({
    where: { id: user.id },
    data: { lastLogin: new Date() },
  });

  // Generate tokens
  const token = generateToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });

  const refreshToken = generateRefreshToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      isVerified: user.isVerified,
      isActive: user.isActive,
      profilePhoto: user.profilePhoto,
    },
    token,
    refreshToken,
  };
};

/**
 * Change user password
 */
export const changePassword = async (
  userId: number,
  currentPassword: string,
  newPassword: string
): Promise<void> => {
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
  const newPasswordHash = await bcrypt.hash(newPassword, 10);

  // Update password
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash: newPasswordHash },
  });
};

/**
 * Request password reset (sends email with reset link)
 */
export const requestPasswordReset = async (email: string): Promise<void> => {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    // Don't reveal if user exists
    return;
  }

  // Generate reset token (in production, store this in DB with expiry)
  const resetToken = generateToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });

  // Send reset email
  const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
  
  try {
    await sendEmail({
      to: user.email,
      subject: 'Password Reset Request',
      html: `
        <h1>Password Reset Request</h1>
        <p>Hi ${user.name},</p>
        <p>You requested to reset your password. Click the link below to reset it:</p>
        <a href="${resetLink}">Reset Password</a>
        <p>This link will expire in 1 hour.</p>
        <p>If you didn't request this, please ignore this email.</p>
      `,
    });
  } catch (error) {
    console.error('Failed to send reset email:', error);
    throw new Error('Failed to send password reset email');
  }
};

/**
 * Get user profile by ID
 */
export const getUserProfile = async (userId: number) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      phoneNumber: true,
      city: true,
      profilePhoto: true,
      isActive: true,
      isVerified: true,
      createdAt: true,
      lastLogin: true,
      provider: {
        select: {
          id: true,
          bio: true,
          profilePhoto: true,
          skillLevel: true,
          totalServices: true,
          confidenceScore: true,
          expertise: true,
          serviceAreas: true,
        },
      },
      loyaltyWallet: {
        select: {
          pointsBalance: true,
        },
      },
    },
  });

  if (!user) {
    throw new Error('User not found');
  }

  return user;
};

/**
 * Update user profile
 */
export const updateUserProfile = async (
  userId: number,
  data: {
    name?: string;
    phoneNumber?: string;
    city?: string;
    bio?: string;
    expertise?: string[];
    serviceAreas?: string[];
  }
) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { provider: true },
  });

  if (!user) {
    throw new Error('User not found');
  }

  // Build update data object only with provided fields
  const userUpdateData: any = {};
  if (data.name !== undefined) userUpdateData.name = data.name;
  if (data.phoneNumber !== undefined) userUpdateData.phoneNumber = data.phoneNumber;
  if (data.city !== undefined) userUpdateData.city = data.city;

  // Update user basic info only if there are fields to update
  const updatedUser = Object.keys(userUpdateData).length > 0
    ? await prisma.user.update({
        where: { id: userId },
        data: userUpdateData,
      })
    : user;

  // If provider, update provider-specific fields
  if (user.provider) {
    const providerUpdateData: any = {};
    if (data.bio !== undefined) providerUpdateData.bio = data.bio;
    if (data.expertise !== undefined) providerUpdateData.expertise = data.expertise;
    if (data.serviceAreas !== undefined) providerUpdateData.serviceAreas = data.serviceAreas;

    if (Object.keys(providerUpdateData).length > 0) {
      await prisma.provider.update({
        where: { userId: userId },
        data: providerUpdateData,
      });
    }
  }

  return updatedUser;
};
