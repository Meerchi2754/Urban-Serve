"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadProfilePhoto = exports.updateProfile = exports.getProfile = exports.updateBankAccount = exports.getBankAccount = exports.requestWithdrawal = exports.getWithdrawals = exports.getTransactions = exports.getEarningsSummary = exports.servicesCreate = exports.update = void 0;
const provider_services_1 = require("../services/provider.services");
const provider_services_2 = require("../services/provider.services");
require("dotenv").config();
const update = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const [response, providerDetailResponse] = yield (0, provider_services_1.updateProvider)(req.user, req.body);
        if (!response) {
            throw new Error(`User not Updated!`);
        }
        let result = Object.assign(Object.assign({}, response), providerDetailResponse);
        if (response && providerDetailResponse) {
            return res.status(201).json({
                data: result,
                message: "Updated in User and Provider Details",
            });
        }
        res
            .status(201)
            .json({ data: response, message: "Updated Only in User Detail" });
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
});
exports.update = update;
const servicesCreate = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userId = req.user.userId;
        const providerDetailId = yield (0, provider_services_2.getProviderDetailId)(userId);
        const id = providerDetailId === null || providerDetailId === void 0 ? void 0 : providerDetailId.id;
        const serviceResponse = yield (0, provider_services_2.createService)(id, req.body);
        if (!serviceResponse) {
            throw new Error(`Service not Created!`);
        }
        res.status(201).json({ success: true, data: serviceResponse });
    }
    catch (e) {
        res.status(400).json({
            success: false,
            message: e.message,
        });
    }
});
exports.servicesCreate = servicesCreate;
/**
 * Get provider earnings summary
 */
const getEarningsSummary = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userId = req.user.userId;
        const { getProviderEarningsSummary } = yield Promise.resolve().then(() => __importStar(require('../services/provider.services')));
        const summary = yield getProviderEarningsSummary(userId);
        res.status(200).json({
            success: true,
            data: summary,
        });
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
});
exports.getEarningsSummary = getEarningsSummary;
/**
 * Get provider transactions
 */
const getTransactions = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userId = req.user.userId;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const type = req.query.type;
        const { getProviderTransactions } = yield Promise.resolve().then(() => __importStar(require('../services/provider.services')));
        const data = yield getProviderTransactions(userId, page, limit, type);
        res.status(200).json({
            success: true,
            data,
        });
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
});
exports.getTransactions = getTransactions;
/**
 * Get provider withdrawal requests
 */
const getWithdrawals = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userId = req.user.userId;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const status = req.query.status;
        const { getProviderWithdrawals } = yield Promise.resolve().then(() => __importStar(require('../services/provider.services')));
        const data = yield getProviderWithdrawals(userId, page, limit, status);
        res.status(200).json({
            success: true,
            data,
        });
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
});
exports.getWithdrawals = getWithdrawals;
/**
 * Request withdrawal
 */
const requestWithdrawal = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userId = req.user.userId;
        const { amount } = req.body;
        if (!amount || amount <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid withdrawal amount',
            });
        }
        const { requestWithdrawal } = yield Promise.resolve().then(() => __importStar(require('../services/provider.services')));
        const withdrawal = yield requestWithdrawal(userId, amount);
        res.status(201).json({
            success: true,
            message: 'Withdrawal request submitted successfully',
            data: withdrawal,
        });
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
});
exports.requestWithdrawal = requestWithdrawal;
/**
 * Get bank account details
 */
const getBankAccount = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userId = req.user.userId;
        const { getProviderBankAccount } = yield Promise.resolve().then(() => __importStar(require('../services/provider.services')));
        const bankAccount = yield getProviderBankAccount(userId);
        res.status(200).json({
            success: true,
            data: bankAccount,
        });
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
});
exports.getBankAccount = getBankAccount;
/**
 * Update bank account details
 */
const updateBankAccount = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userId = req.user.userId;
        const { accountHolderName, accountNumber, ifscCode, bankName } = req.body;
        if (!accountHolderName || !accountNumber || !ifscCode || !bankName) {
            return res.status(400).json({
                success: false,
                message: 'All bank account fields are required',
            });
        }
        const { updateProviderBankAccount } = yield Promise.resolve().then(() => __importStar(require('../services/provider.services')));
        const bankAccount = yield updateProviderBankAccount(userId, {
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
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
});
exports.updateBankAccount = updateBankAccount;
/**
 * Get provider profile
 */
const getProfile = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userId = req.user.userId;
        const { getProviderProfile } = yield Promise.resolve().then(() => __importStar(require('../services/provider.services')));
        const profile = yield getProviderProfile(userId);
        res.status(200).json({
            success: true,
            data: profile,
        });
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
});
exports.getProfile = getProfile;
/**
 * Update provider profile
 */
const updateProfile = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userId = req.user.userId;
        const { name, phoneNumber, city, bio, expertise, serviceAreas, profilePhoto } = req.body;
        const { updateProviderProfile } = yield Promise.resolve().then(() => __importStar(require('../services/provider.services')));
        const profile = yield updateProviderProfile(userId, {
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
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
});
exports.updateProfile = updateProfile;
/**
 * Upload profile photo
 */
const uploadProfilePhoto = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userId = req.user.userId;
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded',
            });
        }
        const { uploadToCloudinary } = yield Promise.resolve().then(() => __importStar(require('../utils/cloudinary.util')));
        const result = yield uploadToCloudinary(req.file.buffer, 'provider-profiles');
        // Update provider profile with new photo URL
        const { updateProviderProfile } = yield Promise.resolve().then(() => __importStar(require('../services/provider.services')));
        yield updateProviderProfile(userId, {
            profilePhoto: result.secure_url,
        });
        res.status(200).json({
            success: true,
            message: 'Profile photo uploaded successfully',
            data: {
                url: result.secure_url,
            },
        });
    }
    catch (error) {
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
});
exports.uploadProfilePhoto = uploadProfilePhoto;
//# sourceMappingURL=provider.controller.js.map