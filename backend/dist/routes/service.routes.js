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
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const serviceController = __importStar(require("../controller/service.controller"));
const middleware_1 = require("../middleware/middleware");
const router = (0, express_1.Router)();
// Public routes
router.get('/', serviceController.getServices);
// Provider routes - Must come before /:id to avoid route conflicts
router.get('/my-services', middleware_1.protect, (0, middleware_1.authorize)('PROVIDER'), serviceController.getMyServices);
router.post('/', middleware_1.protect, (0, middleware_1.authorize)('PROVIDER'), serviceController.createService);
router.patch('/:id', middleware_1.protect, (0, middleware_1.authorize)('PROVIDER'), serviceController.updateService);
router.delete('/:id', middleware_1.protect, (0, middleware_1.authorize)('PROVIDER'), serviceController.deleteService);
router.patch('/:id/toggle-status', middleware_1.protect, (0, middleware_1.authorize)('PROVIDER'), serviceController.toggleServiceStatus);
// Public route - Must come after specific routes
router.get('/:id', serviceController.getServiceById);
router.get('/:id/reviews', serviceController.getServiceReviews);
// Admin/Sub-admin routes
router.patch('/:id/approve', middleware_1.protect, (0, middleware_1.authorize)('ADMIN', 'SUB_ADMIN'), serviceController.approveService);
router.patch('/:id/reject', middleware_1.protect, (0, middleware_1.authorize)('ADMIN', 'SUB_ADMIN'), serviceController.rejectService);
exports.default = router;
//# sourceMappingURL=service.routes.js.map