import { Response } from "express";
import { AuthRequest } from "../middleware/middleware";
export declare const update: (req: AuthRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const servicesCreate: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Get provider earnings summary
 */
export declare const getEarningsSummary: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Get provider transactions
 */
export declare const getTransactions: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Get provider withdrawal requests
 */
export declare const getWithdrawals: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Request withdrawal
 */
export declare const requestWithdrawal: (req: AuthRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/**
 * Get bank account details
 */
export declare const getBankAccount: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Update bank account details
 */
export declare const updateBankAccount: (req: AuthRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
/**
 * Get provider profile
 */
export declare const getProfile: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Update provider profile
 */
export declare const updateProfile: (req: AuthRequest, res: Response) => Promise<void>;
/**
 * Upload profile photo
 */
export declare const uploadProfilePhoto: (req: AuthRequest, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
//# sourceMappingURL=provider.controller.d.ts.map