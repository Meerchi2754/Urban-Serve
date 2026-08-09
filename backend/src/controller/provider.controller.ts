import { updateProvider } from "../services/provider.services";
import { Request, Response } from "express";
import {
  createService,
  getProviderDetailId,
} from "../services/provider.services";
import { AuthRequest } from "../middleware/middleware";
require("dotenv").config();

export const update = async (req: AuthRequest, res: Response) => {
  try {
    const [response, providerDetailResponse] = await updateProvider(
      req.user!,
      req.body,
    );
    if (!response) {
      throw new Error(`User not Updated!`);
    }
    let result = {
      ...response,
      ...providerDetailResponse,
    };
    if (response && providerDetailResponse) {
      return res.status(201).json({
        data: result,
        message: "Updated in User and Provider Details",
      });
    }
    res
      .status(201)
      .json({ data: response, message: "Updated Only in User Detail" });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const servicesCreate = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const providerDetailId = await getProviderDetailId(userId);
    const id = providerDetailId?.id;
    const serviceResponse = await createService(id!, req.body);
    if (!serviceResponse) {
      throw new Error(`Service not Created!`);
    }
    res.status(201).json({ success: true, data: serviceResponse });
  } catch (e: any) {
    res.status(400).json({
      success: false,
      message: e.message,
    });
  }
};


/**
 * Get provider earnings summary
 */
export const getEarningsSummary = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { getProviderEarningsSummary } = await import('../services/provider.services');
    const summary = await getProviderEarningsSummary(userId);
    
    res.status(200).json({
      success: true,
      data: summary,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * Get provider transactions
 */
export const getTransactions = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const type = req.query.type as string;

    const { getProviderTransactions } = await import('../services/provider.services');
    const data = await getProviderTransactions(userId, page, limit, type);
    
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * Get provider withdrawal requests
 */
export const getWithdrawals = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = req.query.status as string;

    const { getProviderWithdrawals } = await import('../services/provider.services');
    const data = await getProviderWithdrawals(userId, page, limit, status);
    
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * Request withdrawal
 */
export const requestWithdrawal = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { amount } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid withdrawal amount',
      });
    }

    const { requestWithdrawal } = await import('../services/provider.services');
    const withdrawal = await requestWithdrawal(userId, amount);
    
    res.status(201).json({
      success: true,
      message: 'Withdrawal request submitted successfully',
      data: withdrawal,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * Get bank account details
 */
export const getBankAccount = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { getProviderBankAccount } = await import('../services/provider.services');
    const bankAccount = await getProviderBankAccount(userId);
    
    res.status(200).json({
      success: true,
      data: bankAccount,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * Update bank account details
 */
export const updateBankAccount = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { accountHolderName, accountNumber, ifscCode, bankName } = req.body;

    if (!accountHolderName || !accountNumber || !ifscCode || !bankName) {
      return res.status(400).json({
        success: false,
        message: 'All bank account fields are required',
      });
    }

    const { updateProviderBankAccount } = await import('../services/provider.services');
    const bankAccount = await updateProviderBankAccount(userId, {
      accountHolderName,
      accountNumber,
      ifscCode,
      bankName,
    });
    
    res.status(200).json({
      success: true,
      message: 'Bank account updated successfully',
      data: bankAccount,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};


/**
 * Get provider profile
 */
export const getProfile = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { getProviderProfile } = await import('../services/provider.services');
    const profile = await getProviderProfile(userId);
    
    res.status(200).json({
      success: true,
      data: profile,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * Update provider profile
 */
export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { name, phoneNumber, city, bio, expertise, serviceAreas, profilePhoto } = req.body;

    const { updateProviderProfile } = await import('../services/provider.services');
    const profile = await updateProviderProfile(userId, {
      name,
      phoneNumber,
      city,
      bio,
      expertise,
      serviceAreas,
      profilePhoto,
    });
    
    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: profile,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

/**
 * Upload profile photo
 */
export const uploadProfilePhoto = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded',
      });
    }

    const { uploadToCloudinary } = await import('../utils/cloudinary.util');
    const result = await uploadToCloudinary(req.file.buffer, 'provider-profiles');
    
    // Update provider profile with new photo URL
    const { updateProviderProfile } = await import('../services/provider.services');
    await updateProviderProfile(userId, {
      profilePhoto: result.secure_url,
    });
    
    res.status(200).json({
      success: true,
      message: 'Profile photo uploaded successfully',
      data: {
        url: result.secure_url,
      },
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
