import prisma from '../config/prisma';

function monthRange(monthsBack: number) {
  const start = new Date();
  start.setMonth(start.getMonth() - monthsBack);
  start.setDate(1);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setMonth(end.getMonth() + 1);
  return { start, end };
}

function monthLabel(monthsBack: number) {
  const d = new Date();
  d.setMonth(d.getMonth() - monthsBack);
  return d.toLocaleString('default', { month: 'short', year: '2-digit' });
}

// ─── Revenue Analytics ────────────────────────────────────────────────────────

export const getRevenueAnalytics = async (months = 12) => {
  // Monthly gross + net revenue
  const trend: { month: string; gross: number; net: number; gmv: number }[] = [];

  for (let i = months - 1; i >= 0; i--) {
    const { start, end } = monthRange(i);
    const bookings = await prisma.booking.findMany({
      where: { paymentStatus: 'PAID', createdAt: { gte: start, lt: end } },
      select: { totalAmount: true, loyaltyDiscountAmount: true, provider: { select: { commissionRate: true } } },
    });
    const gmv = bookings.reduce((s, b) => s + b.totalAmount, 0);
    const gross = bookings.reduce((s, b) => s + b.totalAmount * (b.provider.commissionRate / 100), 0);
    const net = bookings.reduce((s, b) => s + (b.totalAmount * (b.provider.commissionRate / 100)) - (b.loyaltyDiscountAmount || 0), 0);
    trend.push({ month: monthLabel(i), gross: Math.round(gross), net: Math.round(net), gmv: Math.round(gmv) });
  }

  // Revenue by category
  const categories = await prisma.category.findMany({ select: { id: true, name: true } });
  const byCategory = await Promise.all(
    categories.map(async (cat) => {
      const agg = await prisma.booking.aggregate({
        where: { paymentStatus: 'PAID', service: { categoryId: cat.id } },
        _sum: { totalAmount: true },
      });
      return { category: cat.name, revenue: Math.round(agg._sum.totalAmount ?? 0) };
    })
  );

  // Summary
  const allPaid = await prisma.booking.findMany({
    where: { paymentStatus: 'PAID' },
    select: { totalAmount: true, loyaltyDiscountAmount: true, provider: { select: { commissionRate: true } } },
  });
  const totalGmv = allPaid.reduce((s, b) => s + b.totalAmount, 0);
  const totalGross = allPaid.reduce((s, b) => s + b.totalAmount * (b.provider.commissionRate / 100), 0);
  const totalNet = allPaid.reduce((s, b) => s + (b.totalAmount * (b.provider.commissionRate / 100)) - (b.loyaltyDiscountAmount || 0), 0);

  return { trend, byCategory: byCategory.filter(c => c.revenue > 0), summary: { totalGmv: Math.round(totalGmv), totalGross: Math.round(totalGross), totalNet: Math.round(totalNet) } };
};

// ─── User Analytics ───────────────────────────────────────────────────────────

export const getUserAnalytics = async (months = 12) => {
  const trend: { month: string; consumers: number; providers: number }[] = [];

  for (let i = months - 1; i >= 0; i--) {
    const { start, end } = monthRange(i);
    const [consumers, providers] = await Promise.all([
      prisma.user.count({ where: { role: 'CONSUMER', createdAt: { gte: start, lt: end } } }),
      prisma.user.count({ where: { role: 'PROVIDER', createdAt: { gte: start, lt: end } } }),
    ]);
    trend.push({ month: monthLabel(i), consumers, providers });
  }

  const [totalConsumers, totalProviders, totalAdmins, totalSubAdmins] = await Promise.all([
    prisma.user.count({ where: { role: 'CONSUMER' } }),
    prisma.user.count({ where: { role: 'PROVIDER' } }),
    prisma.user.count({ where: { role: 'ADMIN' } }),
    prisma.user.count({ where: { role: 'SUB_ADMIN' } }),
  ]);

  const byRole = [
    { role: 'Consumer', count: totalConsumers },
    { role: 'Provider', count: totalProviders },
    { role: 'Admin', count: totalAdmins },
    { role: 'Sub-Admin', count: totalSubAdmins },
  ];

  return { trend, byRole };
};

// ─── Booking Analytics ────────────────────────────────────────────────────────

export const getBookingAnalytics = async (months = 6) => {
  const trend: { month: string; bookings: number }[] = [];

  for (let i = months - 1; i >= 0; i--) {
    const { start, end } = monthRange(i);
    const count = await prisma.booking.count({ where: { createdAt: { gte: start, lt: end } } });
    trend.push({ month: monthLabel(i), bookings: count });
  }

  // Status distribution
  const statuses = ['PENDING', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'DISPUTED'] as const;
  const statusCounts = await Promise.all(
    statuses.map(async (s) => ({ status: s, count: await prisma.booking.count({ where: { status: s } }) }))
  );

  // Cancellation rate
  const [total, cancelled] = await Promise.all([
    prisma.booking.count(),
    prisma.booking.count({ where: { status: 'CANCELLED' } }),
  ]);
  const cancellationRate = total > 0 ? Math.round((cancelled / total) * 100 * 10) / 10 : 0;

  return { trend, statusDistribution: statusCounts, cancellationRate, totalBookings: total };
};

// ─── Quality Analytics ────────────────────────────────────────────────────────

export const getQualityAnalytics = async (months = 6) => {
  const trend: { month: string; avgScore: number }[] = [];

  for (let i = months - 1; i >= 0; i--) {
    const { start, end } = monthRange(i);
    const agg = await prisma.qualityAudit.aggregate({
      where: { createdAt: { gte: start, lt: end } },
      _avg: { averageScore: true },
    });
    trend.push({ month: monthLabel(i), avgScore: Math.round((agg._avg.averageScore ?? 0) * 10) / 10 });
  }

  // Verdict distribution
  const verdicts = ['EXCELLENT', 'GOOD', 'ACCEPTABLE', 'NEEDS_IMPROVEMENT'] as const;
  const verdictCounts = await Promise.all(
    verdicts.map(async (v) => ({ verdict: v, count: await prisma.qualityAudit.count({ where: { verdict: v } }) }))
  );

  // Overall avg
  const overall = await prisma.qualityAudit.aggregate({ _avg: { averageScore: true, overallRating: true } });

  return {
    trend,
    verdictDistribution: verdictCounts,
    overallAvgScore: Math.round((overall._avg.averageScore ?? 0) * 10) / 10,
    overallAvgRating: Math.round((overall._avg.overallRating ?? 0) * 10) / 10,
  };
};

// ─── Top Performers ───────────────────────────────────────────────────────────

export const getTopPerformers = async () => {
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  const providers = await prisma.provider.findMany({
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
};
