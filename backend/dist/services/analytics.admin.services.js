"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTopPerformers = exports.getQualityAnalytics = exports.getBookingAnalytics = exports.getUserAnalytics = exports.getRevenueAnalytics = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
function monthRange(monthsBack) {
    const start = new Date();
    start.setMonth(start.getMonth() - monthsBack);
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setMonth(end.getMonth() + 1);
    return { start, end };
}
function monthLabel(monthsBack) {
    const d = new Date();
    d.setMonth(d.getMonth() - monthsBack);
    return d.toLocaleString('default', { month: 'short', year: '2-digit' });
}
// ─── Revenue Analytics ────────────────────────────────────────────────────────
const getRevenueAnalytics = (...args_1) => __awaiter(void 0, [...args_1], void 0, function* (months = 12) {
    // Monthly gross + net revenue
    const trend = [];
    for (let i = months - 1; i >= 0; i--) {
        const { start, end } = monthRange(i);
        const bookings = yield prisma_1.default.booking.findMany({
            where: { paymentStatus: 'PAID', createdAt: { gte: start, lt: end } },
            select: { totalAmount: true, loyaltyDiscountAmount: true, provider: { select: { commissionRate: true } } },
        });
        const gmv = bookings.reduce((s, b) => s + b.totalAmount, 0);
        const gross = bookings.reduce((s, b) => s + b.totalAmount * (b.provider.commissionRate / 100), 0);
        const net = bookings.reduce((s, b) => s + (b.totalAmount * (b.provider.commissionRate / 100)) - (b.loyaltyDiscountAmount || 0), 0);
        trend.push({ month: monthLabel(i), gross: Math.round(gross), net: Math.round(net), gmv: Math.round(gmv) });
    }
    // Revenue by category
    const categories = yield prisma_1.default.category.findMany({ select: { id: true, name: true } });
    const byCategory = yield Promise.all(categories.map((cat) => __awaiter(void 0, void 0, void 0, function* () {
        var _a;
        const agg = yield prisma_1.default.booking.aggregate({
            where: { paymentStatus: 'PAID', service: { categoryId: cat.id } },
            _sum: { totalAmount: true },
        });
        return { category: cat.name, revenue: Math.round((_a = agg._sum.totalAmount) !== null && _a !== void 0 ? _a : 0) };
    })));
    // Summary
    const allPaid = yield prisma_1.default.booking.findMany({
        where: { paymentStatus: 'PAID' },
        select: { totalAmount: true, loyaltyDiscountAmount: true, provider: { select: { commissionRate: true } } },
    });
    const totalGmv = allPaid.reduce((s, b) => s + b.totalAmount, 0);
    const totalGross = allPaid.reduce((s, b) => s + b.totalAmount * (b.provider.commissionRate / 100), 0);
    const totalNet = allPaid.reduce((s, b) => s + (b.totalAmount * (b.provider.commissionRate / 100)) - (b.loyaltyDiscountAmount || 0), 0);
    return { trend, byCategory: byCategory.filter(c => c.revenue > 0), summary: { totalGmv: Math.round(totalGmv), totalGross: Math.round(totalGross), totalNet: Math.round(totalNet) } };
});
exports.getRevenueAnalytics = getRevenueAnalytics;
// ─── User Analytics ───────────────────────────────────────────────────────────
const getUserAnalytics = (...args_1) => __awaiter(void 0, [...args_1], void 0, function* (months = 12) {
    const trend = [];
    for (let i = months - 1; i >= 0; i--) {
        const { start, end } = monthRange(i);
        const [consumers, providers] = yield Promise.all([
            prisma_1.default.user.count({ where: { role: 'CONSUMER', createdAt: { gte: start, lt: end } } }),
            prisma_1.default.user.count({ where: { role: 'PROVIDER', createdAt: { gte: start, lt: end } } }),
        ]);
        trend.push({ month: monthLabel(i), consumers, providers });
    }
    const [totalConsumers, totalProviders, totalAdmins, totalSubAdmins] = yield Promise.all([
        prisma_1.default.user.count({ where: { role: 'CONSUMER' } }),
        prisma_1.default.user.count({ where: { role: 'PROVIDER' } }),
        prisma_1.default.user.count({ where: { role: 'ADMIN' } }),
        prisma_1.default.user.count({ where: { role: 'SUB_ADMIN' } }),
    ]);
    const byRole = [
        { role: 'Consumer', count: totalConsumers },
        { role: 'Provider', count: totalProviders },
        { role: 'Admin', count: totalAdmins },
        { role: 'Sub-Admin', count: totalSubAdmins },
    ];
    return { trend, byRole };
});
exports.getUserAnalytics = getUserAnalytics;
// ─── Booking Analytics ────────────────────────────────────────────────────────
const getBookingAnalytics = (...args_1) => __awaiter(void 0, [...args_1], void 0, function* (months = 6) {
    const trend = [];
    for (let i = months - 1; i >= 0; i--) {
        const { start, end } = monthRange(i);
        const count = yield prisma_1.default.booking.count({ where: { createdAt: { gte: start, lt: end } } });
        trend.push({ month: monthLabel(i), bookings: count });
    }
    // Status distribution
    const statuses = ['PENDING', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'DISPUTED'];
    const statusCounts = yield Promise.all(statuses.map((s) => __awaiter(void 0, void 0, void 0, function* () { return ({ status: s, count: yield prisma_1.default.booking.count({ where: { status: s } }) }); })));
    // Cancellation rate
    const [total, cancelled] = yield Promise.all([
        prisma_1.default.booking.count(),
        prisma_1.default.booking.count({ where: { status: 'CANCELLED' } }),
    ]);
    const cancellationRate = total > 0 ? Math.round((cancelled / total) * 100 * 10) / 10 : 0;
    return { trend, statusDistribution: statusCounts, cancellationRate, totalBookings: total };
});
exports.getBookingAnalytics = getBookingAnalytics;
// ─── Quality Analytics ────────────────────────────────────────────────────────
const getQualityAnalytics = (...args_1) => __awaiter(void 0, [...args_1], void 0, function* (months = 6) {
    var _a, _b, _c;
    const trend = [];
    for (let i = months - 1; i >= 0; i--) {
        const { start, end } = monthRange(i);
        const agg = yield prisma_1.default.qualityAudit.aggregate({
            where: { createdAt: { gte: start, lt: end } },
            _avg: { averageScore: true },
        });
        trend.push({ month: monthLabel(i), avgScore: Math.round(((_a = agg._avg.averageScore) !== null && _a !== void 0 ? _a : 0) * 10) / 10 });
    }
    // Verdict distribution
    const verdicts = ['EXCELLENT', 'GOOD', 'ACCEPTABLE', 'NEEDS_IMPROVEMENT'];
    const verdictCounts = yield Promise.all(verdicts.map((v) => __awaiter(void 0, void 0, void 0, function* () { return ({ verdict: v, count: yield prisma_1.default.qualityAudit.count({ where: { verdict: v } }) }); })));
    // Overall avg
    const overall = yield prisma_1.default.qualityAudit.aggregate({ _avg: { averageScore: true, overallRating: true } });
    return {
        trend,
        verdictDistribution: verdictCounts,
        overallAvgScore: Math.round(((_b = overall._avg.averageScore) !== null && _b !== void 0 ? _b : 0) * 10) / 10,
        overallAvgRating: Math.round(((_c = overall._avg.overallRating) !== null && _c !== void 0 ? _c : 0) * 10) / 10,
    };
});
exports.getQualityAnalytics = getQualityAnalytics;
// ─── Top Performers ───────────────────────────────────────────────────────────
const getTopPerformers = () => __awaiter(void 0, void 0, void 0, function* () {
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);
    const providers = yield prisma_1.default.provider.findMany({
        include: {
            user: { select: { name: true, email: true, profilePhoto: true } },
            bookings: {
                where: { status: 'COMPLETED', createdAt: { gte: monthStart } },
                select: { totalAmount: true },
            },
            _count: { select: { bookings: true } },
        },
    });
    return providers
        .map((p) => ({
        id: p.id,
        name: p.user.name,
        email: p.user.email,
        photo: p.user.profilePhoto,
        skillLevel: p.skillLevel,
        confidenceScore: p.confidenceScore,
        bookingsThisMonth: p.bookings.length,
        earningsThisMonth: Math.round(p.bookings.reduce((s, b) => s + b.totalAmount * (1 - p.commissionRate / 100), 0)),
        totalBookings: p._count.bookings,
    }))
        .sort((a, b) => b.bookingsThisMonth - a.bookingsThisMonth)
        .slice(0, 10);
});
exports.getTopPerformers = getTopPerformers;
//# sourceMappingURL=analytics.admin.services.js.map