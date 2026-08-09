import prisma from '../config/prisma';
import { uploadToCloudinary } from '../utils/cloudinary.util';
import { sendEmail } from '../utils/email.util';

interface CreateAuditData {
  bookingId: number;
  userId: number;
  cleanliness: number;
  timeliness: number;
  professionalism: number;
  completeness: number;
  overallRating: number;
  review?: string | undefined;
  photos?: Express.Multer.File[];
  issueReported: boolean;
  issueType?: string | undefined;
  issueDescription?: string | undefined;
  issuePhotos?: Express.Multer.File[];
}

/**
 * Calculate audit verdict based on average score
 */
const calculateVerdict = (averageScore: number): 'EXCELLENT' | 'GOOD' | 'ACCEPTABLE' | 'NEEDS_IMPROVEMENT' => {
  if (averageScore >= 90) return 'EXCELLENT';
  if (averageScore >= 70) return 'GOOD';
  if (averageScore >= 50) return 'ACCEPTABLE';
  return 'NEEDS_IMPROVEMENT';
};

/**
 * Upload multiple images to Cloudinary
 */
const uploadImages = async (
  files: Express.Multer.File[],
  folder: string
): Promise<string[]> => {
  // Filter out empty files
  const validFiles = files.filter(file => file.buffer && file.buffer.length > 0);
  
  if (validFiles.length === 0) {
    return [];
  }
  
  const uploadPromises = validFiles.map((file) => uploadToCloudinary(file.buffer, folder));
  const results = await Promise.all(uploadPromises);
  return results.map((result) => result.secure_url);
};

/**
 * Create quality audit for a booking
 */
export const createQualityAudit = async (data: CreateAuditData) => {
  // Verify booking exists and belongs to user
  const booking = await prisma.booking.findUnique({
    where: { id: data.bookingId },
    include: {
      consumer: {
        select: {
          name: true,
          email: true,
        },
      },
      service: {
        select: {
          title: true,
        },
      },
      provider: {
        include: {
          user: {
            select: {
              name: true,
              email: true,
            },
          },
        },
      },
    },
  });

  if (!booking) {
    throw new Error('Booking not found');
  }

  if (booking.consumerId !== data.userId) {
    throw new Error('Unauthorized: This booking does not belong to you');
  }

  if (booking.status !== 'COMPLETED') {
    throw new Error('Can only audit completed bookings');
  }

  // Check if audit already exists
  const existingAudit = await prisma.qualityAudit.findUnique({
    where: { bookingId: data.bookingId },
  });

  if (existingAudit) {
    throw new Error('Quality audit already submitted for this booking');
  }

  // Calculate average score
  const averageScore =
    (data.cleanliness + data.timeliness + data.professionalism + data.completeness) / 4;
  const verdict = calculateVerdict(averageScore);

  // Upload photos to Cloudinary with proper folder structure
  let photoUrls: string[] = [];
  let issuePhotoUrls: string[] = [];

  if (data.photos && data.photos.length > 0) {
    photoUrls = await uploadImages(data.photos, `audit-photos`);
  }

  if (data.issuePhotos && data.issuePhotos.length > 0) {
    issuePhotoUrls = await uploadImages(
      data.issuePhotos,
      `audit-issue-photos`
    );
  }

  // Create quality audit
  const audit = await prisma.qualityAudit.create({
    data: {
      bookingId: data.bookingId,
      userId: data.userId,
      cleanliness: data.cleanliness,
      timeliness: data.timeliness,
      professionalism: data.professionalism,
      completeness: data.completeness,
      overallRating: data.overallRating,
      averageScore,
      verdict,
      review: data.review ?? null,
      photos: photoUrls,
      issueReported: data.issueReported,
      issueType: data.issueType ?? null,
      issueDescription: data.issueDescription ?? null,
      issuePhotos: issuePhotoUrls,
    },
  });

  // Update provider stats based on verdict
  if (verdict === 'EXCELLENT') {
    // Award quality bonus (can be implemented later)
    console.log('Quality bonus awarded to provider');
  } else if (verdict === 'NEEDS_IMPROVEMENT') {
    // Check if provider has 3+ poor audits
    const poorAuditsCount = await prisma.qualityAudit.count({
      where: {
        booking: {
          providerId: booking.providerId,
        },
        verdict: 'NEEDS_IMPROVEMENT',
      },
    });

    if (poorAuditsCount >= 3) {
      // Flag provider account
      await prisma.flaggedProvider.upsert({
        where: {
          providerId: booking.providerId,
        },
        update: {
          needsImprovementCount: poorAuditsCount,
          status: 'UNDER_REVIEW',
        },
        create: {
          providerId: booking.providerId,
          needsImprovementCount: poorAuditsCount,
          status: 'UNDER_REVIEW',
        },
      });

      console.log(`Provider ${booking.providerId} flagged for poor quality`);
    }
  }

  // Send email to provider
  try {
    await sendEmail({
      to: booking.provider.user.email,
      subject: 'Quality Audit Received - UrbanRozgar',
      html: `
        <h1>Quality Audit Received</h1>
        <p>Hi ${booking.provider.user.name},</p>
        <p>${booking.consumer.name} has submitted a quality audit for <strong>${booking.service.title}</strong>.</p>
        <p><strong>Verdict:</strong> ${verdict}</p>
        <p><strong>Average Score:</strong> ${averageScore.toFixed(1)}/5</p>
        <p><strong>Overall Rating:</strong> ${data.overallRating}/5</p>
        ${data.review ? `<p><strong>Review:</strong> ${data.review}</p>` : ''}
        <p>You can view the full audit details in your dashboard.</p>
        <p>Thank you for using UrbanRozgar!</p>
      `,
    });
  } catch (error) {
    console.error('Failed to send audit email:', error);
  }

  return audit;
};

/**
 * Get quality audit by booking ID
 */
export const getAuditByBookingId = async (bookingId: number, userId: number) => {
  const audit = await prisma.qualityAudit.findUnique({
    where: { bookingId },
    include: {
      booking: {
        include: {
          consumer: {
            select: {
              id: true,
              name: true,
            },
          },
          service: {
            select: {
              title: true,
            },
          },
          provider: {
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!audit) {
    throw new Error('Quality audit not found');
  }

  // Verify access rights
  const booking = audit.booking;
  if (booking.consumerId !== userId && booking.provider.user.id !== userId) {
    throw new Error('Unauthorized access to this audit');
  }

  return audit;
};

/**
 * Get all audits for a provider
 */
export const getProviderAudits = async (providerId: number, page = 1, limit = 10) => {
  const skip = (page - 1) * limit;

  const [audits, total] = await Promise.all([
    prisma.qualityAudit.findMany({
      where: {
        booking: {
          providerId,
        },
      },
      include: {
        booking: {
          include: {
            consumer: {
              select: {
                name: true,
              },
            },
            service: {
              select: {
                title: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      skip,
      take: limit,
    }),
    prisma.qualityAudit.count({
      where: {
        booking: {
          providerId,
        },
      },
    }),
  ]);

  // Calculate stats
  const stats = await prisma.qualityAudit.aggregate({
    where: {
      booking: {
        providerId,
      },
    },
    _avg: {
      averageScore: true,
      overallRating: true,
    },
  });

  const verdictCounts = await prisma.qualityAudit.groupBy({
    by: ['verdict'],
    where: {
      booking: {
        providerId,
      },
    },
    _count: true,
  });

  return {
    audits,
    total,
    page,
    totalPages: Math.ceil(total / limit),
    stats: {
      averageScore: stats._avg.averageScore || 0,
      averageRating: stats._avg.overallRating || 0,
      verdictCounts: verdictCounts.reduce((acc, item) => {
        acc[item.verdict] = item._count;
        return acc;
      }, {} as Record<string, number>),
    },
  };
};
