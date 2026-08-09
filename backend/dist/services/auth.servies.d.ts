export declare const registerService: (userData: any) => Promise<{
    id: number;
    name: string;
    email: string;
    role: import(".prisma/client").$Enums.Role;
}>;
export declare const loginService: (email: string, password: string) => Promise<{
    token: string;
    user: {
        id: number;
        name: string;
        email: string;
        Role: import(".prisma/client").$Enums.Role;
    };
}>;
export declare const deleteService: (userData: any) => Promise<{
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
//# sourceMappingURL=auth.servies.d.ts.map