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
exports.addCategoryWithQuestions = void 0;
const subadminService = __importStar(require("../services/subadmin.services"));
const addCategoryWithQuestions = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { category, questions } = req.body;
        // Validation
        if (!category || !category.name || !category.slug) {
            return res.status(400).json({
                success: false,
                message: 'Category name and slug are required',
            });
        }
        if (!questions || typeof questions !== 'object') {
            return res.status(400).json({
                success: false,
                message: 'Questions object is required',
            });
        }
        // Validate slug format (lowercase, alphanumeric, hyphens only)
        const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
        if (!slugRegex.test(category.slug)) {
            return res.status(400).json({
                success: false,
                message: 'Slug must be lowercase, alphanumeric, and can contain hyphens',
            });
        }
        const result = yield subadminService.addCategoryWithQuestions({
            category: {
                name: category.name.trim(),
                slug: category.slug.trim().toLowerCase(),
                icon: ((_a = category.icon) === null || _a === void 0 ? void 0 : _a.trim()) || null,
            },
            questions,
        });
        res.status(201).json({
            success: true,
            message: 'Category and questions created successfully',
            data: result,
        });
    }
    catch (error) {
        const statusCode = error.message.includes('already exists') ? 409 : 500;
        res.status(statusCode).json({
            success: false,
            message: error.message || 'Failed to create category with questions',
        });
    }
});
exports.addCategoryWithQuestions = addCategoryWithQuestions;
//# sourceMappingURL=subadmin.controller.js.map