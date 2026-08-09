import { Request, Response, NextFunction } from 'express';
import { JWTPayload } from '../utils/jwt.util';
export interface AuthRequest extends Request {
    user?: JWTPayload;
}
/**
 * Authentication Middleware
 * Verifies JWT token from cookies or Authorization header
 */
export declare const protect: (req: AuthRequest, res: Response, next: NextFunction) => Promise<void>;
/**
 * Role-based Authorization Middleware
 * Restricts access based on user roles
 */
export declare const authorize: (...roles: string[]) => (req: AuthRequest, res: Response, next: NextFunction) => void;
/**
 * Error Handler Middleware
 */
export declare const errorHandler: (err: any, req: Request, res: Response, next: NextFunction) => void;
/**
 * Alias for protect middleware (for backward compatibility)
 */
export declare const authenticate: (req: AuthRequest, res: Response, next: NextFunction) => Promise<void>;
/**
 * Provider Role Middleware
 * Restricts access to PROVIDER role only
 */
export declare const isProvider: (req: AuthRequest, res: Response, next: NextFunction) => void;
//# sourceMappingURL=middleware.d.ts.map