export interface JWTPayload {
    userId: number;
    email: string;
    role: string;
}
export declare const generateToken: (payload: JWTPayload) => string;
export declare const verifyToken: (token: string) => JWTPayload;
export declare const generateRefreshToken: (payload: JWTPayload) => string;
//# sourceMappingURL=jwt.util.d.ts.map