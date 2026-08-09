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
export declare const registerUser: (data: RegisterData) => Promise<LoginResponse>;
/**
 * Login user (all roles use same endpoint)
 */
export declare const loginUser: (email: string, password: string) => Promise<LoginResponse>;
/**
 * Change user password
 */
export declare const changePassword: (userId: number, currentPassword: string, newPassword: string) => Promise<void>;
/**
 * Request password reset (sends email with reset link)
 */
export declare const requestPasswordReset: (email: string) => Promise<void>;
/**
 * Get user profile by ID
 */
export declare const getUserProfile: (userId: number) => Promise<{
    name: string;
    id: number;
    email: string;
    role: import(".prisma/client").$Enums.Role;
    phoneNumber: string | null;
    city: string | null;
    profilePhoto: string | null;
    isActive: boolean;
    isVerified: boolean;
    createdAt: Date;
    lastLogin: Date | null;
    provider: {
        id: number;
        profilePhoto: string | null;
        bio: string | null;
        skillLevel: import(".prisma/client").$Enums.SkillLevel;
        totalServices: number;
        confidenceScore: number;
        expertise: string[];
        serviceAreas: string[];
    } | null;
    loyaltyWallet: {
        pointsBalance: number;
    } | null;
}>;
/**
 * Update user profile
 */
export declare const updateUserProfile: (userId: number, data: {
    name?: string;
    phoneNumber?: string;
    city?: string;
    bio?: string;
    expertise?: string[];
    serviceAreas?: string[];
}) => Promise<{
    name: string;
    id: number;
    email: string;
    passwordHash: string;
    role: import(".prisma/client").$Enums.Role;
    phoneNumber: string | null;
    city: string | null;
    profilePhoto: string | null;
    isActive: boolean;
    isVerified: boolean;
    createdAt: Date;
    updatedAt: Date;
    lastLogin: Date | null;
}>;
export {};
//# sourceMappingURL=auth.service.d.ts.map