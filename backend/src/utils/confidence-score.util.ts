import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface ConfidenceFactors {
  completionRate: number;
  cancellationBehaviour: number;
  ratingConsistency: number;
  skillRelevance: number;
  recencyOfActivity: number;
  geoProximityReliability: number;
  complaintResolutionSpeed: number;
}

/**
 * Calculate Service Confidence Score (0-100)
 * Based on 7 weighted factors
 */
export const calculateConfidenceScore = async (
  providerId: number
): Promise<{ score: number; factors: ConfidenceFactors }> => {
  // Fetch provider bookings and audits
  const bookings = await prisma.booking.findMany({
    where: { providerId },
    include: { qualityAudit: true },
  });

  const totalBookings = bookings.length;
  if (totalBookings === 0) {
    return {
      score: 0,
      factors: {
        completionRate: 0,
        cancellationBehaviour: 0,
        ratingConsistency: 0,
        skillRelevance: 0,
        recencyOfActivity: 0,
        geoProximityReliability: 0,
        complaintResolutionSpeed: 0,
      },
    };
  }

  // 1. Completion Rate (20% weight)
  const completedBookings = bookings.filter((b) => b.status === 'COMPLETED').length;
  const acceptedBookings = bookings.filter((b) => 
    ['ACCEPTED', 'IN_PROGRESS', 'COMPLETED'].includes(b.status)
  ).length;
  const completionRate = acceptedBookings > 0 ? (completedBookings / acceptedBookings) * 100 : 0;

  // 2. Cancellation Behaviour (15% weight)
  const cancelledBookings = bookings.filter((b) => b.status === 'CANCELLED').length;
  const cancellationRate = totalBookings > 0 ? (cancelledBookings / totalBookings) : 0;
  const cancellationBehaviour = Math.max(0, 100 - cancellationRate * 100);

  // 3. Rating Consistency (20% weight)
  const audits = bookings.filter((b) => b.qualityAudit).map((b) => b.qualityAudit!);
  let ratingConsistency = 50; // Default
  if (audits.length > 0) {
    const ratings = audits.map((a) => a.overallRating);
    const avgRating = ratings.reduce((a, b) => a + b, 0) / ratings.length;
    const variance = ratings.reduce((sum, r) => sum + Math.pow(r - avgRating, 2), 0) / ratings.length;
    ratingConsistency = Math.max(0, 100 - variance * 20);
  }

  // 4. Skill Relevance (10% weight)
  const provider = await prisma.provider.findUnique({ where: { id: providerId } });
  const skillRelevance = provider?.expertise.length ? Math.min(100, provider.expertise.length * 20) : 50;

  // 5. Recency of Activity (15% weight)
  const lastBooking = bookings.sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )[0];
  const daysSinceLastBooking = lastBooking
    ? Math.floor((Date.now() - new Date(lastBooking.createdAt).getTime()) / (1000 * 60 * 60 * 24))
    : 365;
  const recencyOfActivity = Math.max(0, 100 - daysSinceLastBooking);

  // 6. Geo-Proximity Reliability (10% weight)
  const rejectedBookings = bookings.filter((b) => b.status === 'REJECTED').length;
  const geoProximityReliability = Math.max(0, 100 - (rejectedBookings / totalBookings) * 100);

  // 7. Complaint Resolution Speed (10% weight)
  const disputes = await prisma.dispute.findMany({
    where: { booking: { providerId } },
  });
  const resolvedDisputes = disputes.filter((d) => d.status === 'RESOLVED').length;
  const complaintResolutionSpeed = disputes.length > 0 
    ? (resolvedDisputes / disputes.length) * 100 
    : 100;

  // Calculate weighted score
  const factors: ConfidenceFactors = {
    completionRate,
    cancellationBehaviour,
    ratingConsistency,
    skillRelevance,
    recencyOfActivity,
    geoProximityReliability,
    complaintResolutionSpeed,
  };

  const score = Math.round(
    completionRate * 0.2 +
    cancellationBehaviour * 0.15 +
    ratingConsistency * 0.2 +
    skillRelevance * 0.1 +
    recencyOfActivity * 0.15 +
    geoProximityReliability * 0.1 +
    complaintResolutionSpeed * 0.1
  );

  return { score: Math.min(100, Math.max(0, score)), factors };
};

export const getConfidenceScoreColor = (score: number): string => {
  if (score >= 80) return 'green';
  if (score >= 50) return 'amber';
  return 'red';
};

export const getConfidenceScoreLabel = (score: number): string => {
  if (score >= 80) return 'High Confidence';
  if (score >= 50) return 'Medium Confidence';
  return 'Low Confidence';
};
