"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_routes_1 = __importDefault(require("./auth.routes"));
const service_routes_1 = __importDefault(require("./service.routes"));
const category_routes_1 = __importDefault(require("./category.routes"));
const dashboard_routes_1 = __importDefault(require("./dashboard.routes"));
const booking_routes_1 = __importDefault(require("./booking.routes"));
const analytics_routes_1 = __importDefault(require("./analytics.routes"));
const payment_routes_1 = __importDefault(require("./payment.routes"));
const qualityAudit_routes_1 = __importDefault(require("./qualityAudit.routes"));
const admin_routes_1 = __importDefault(require("./admin.routes"));
const contact_routes_1 = __importDefault(require("./contact.routes"));
const provider_routes_1 = __importDefault(require("./provider.routes"));
const user_routes_1 = __importDefault(require("./user.routes"));
const achievement_routes_1 = __importDefault(require("./achievement.routes"));
const earnings_routes_1 = __importDefault(require("./earnings.routes"));
const loyalty_routes_1 = __importDefault(require("./loyalty.routes"));
const subadmin_routes_1 = __importDefault(require("./subadmin.routes"));
const router = (0, express_1.Router)();
// API version prefix: /api/v1
router.use('/v1/auth', auth_routes_1.default);
router.use('/v1/services', service_routes_1.default);
router.use('/v1/categories', category_routes_1.default);
router.use('/v1/dashboard', dashboard_routes_1.default);
router.use('/v1/bookings', booking_routes_1.default);
router.use('/v1/analytics', analytics_routes_1.default);
router.use('/v1/payments', payment_routes_1.default);
router.use('/v1/audits', qualityAudit_routes_1.default);
router.use('/v1/admin', admin_routes_1.default);
router.use('/v1/contact', contact_routes_1.default);
router.use('/v1/provider', provider_routes_1.default);
router.use('/v1/user', user_routes_1.default);
router.use('/v1/loyalty', loyalty_routes_1.default);
router.use('/v1/achievements', achievement_routes_1.default);
router.use('/v1/earnings', earnings_routes_1.default);
router.use('/v1/subadmin', subadmin_routes_1.default);
// Health check endpoint
router.get('/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Urban Rozgar API is running',
        timestamp: new Date().toISOString(),
    });
});
exports.default = router;
//# sourceMappingURL=index.js.map