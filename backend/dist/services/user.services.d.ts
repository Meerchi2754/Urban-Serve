interface UpdateProfileData {
    name?: string;
    phoneNumber?: string;
    city?: string;
}
export declare class UserService {
    /**
     * Get user profile by ID
     */
    static getUserProfile(userId: number): Promise<{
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
        updatedAt: Date;
        provider: {
            id: number;
            profilePhoto: string | null;
            bio: string | null;
            skillLevel: import(".prisma/client").$Enums.SkillLevel;
            confidenceScore: number;
        } | null;
        loyaltyWallet: {
            id: number;
            pointsBalance: number;
        } | null;
    }>;
    /**
     * Update user profile
     */
    static updateUserProfile(userId: number, data: UpdateProfileData): Promise<{
        name: string;
        id: number;
        email: string;
        role: import(".prisma/client").$Enums.Role;
        phoneNumber: string | null;
        city: string | null;
        isActive: boolean;
        updatedAt: Date;
    }>;
    /**
     * Update profile photo (for all users)
     */
    static updateProfilePhoto(userId: number, photoUrl: string | null): Promise<{
        photoUrl: string | null;
    }>;
    /**
     * Change user password
     */
    static changePassword(userId: number, currentPassword: string, newPassword: string): Promise<boolean>;
    /**
     * Deactivate user account
     */
    static deactivateAccount(userId: number): Promise<boolean>;
}
export declare const updateService: (userId: any, userData: any) => Promise<{
    name: string;
    id: number;
    email: string;
    role: import(".prisma/client").$Enums.Role;
    phoneNumber: string | null;
    city: string | null;
    isActive: boolean;
    updatedAt: Date;
}>;
export {};
//# sourceMappingURL=user.services.d.ts.map