import { Response } from 'express';
import { AuthRequest } from '../middleware/middleware';
import {
  createQualityAudit,
  getAuditByBookingId,
  getProviderAudits,
} from '../services/qualityAudit.services';
import prisma from '../config/prisma';
import { z } from 'zod';

// Validation schema
const createAuditSchema = z.object({
  bookingId: z.number().int().positive(),
  cleanliness: z.number().int().min(1).max(5),
  timeliness: z.number().int().min(1).max(5),
  professionalism: z.number().int().min(1).max(5),
  completeness: z.number().int().min(1).max(5),
  overallRating: z.number().int().min(1).max(5),
  review: z.string().optional(),
  issueReported: z.boolean(),
  issueType: z.string().optional(),
  issueDescription: z.string().optional(),
});

/**
 * Submit quality audit
 * POST /api/v1/audits
 * @access Private (CONSUMER only)
 */
export const submitAudit = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Not authenticated',
      });
      return;
    }

    if (req.user.role !== 'CONSUMER') {
      res.status(403).json({
        success: false,
        message: 'Access denied. Consumer role required.',
      });
      return;
    }

    // Parse and validate request body
    // Handle both string and number inputs from FormData
    const parseNumber = (value: any): number => {
      const parsed = typeof value === 'string' ? parseInt(value, 10) : Number(value);
      return isNaN(parsed) ? 0 : parsed;
    };

    const parseBoolean = (value: any): boolean => {
      if (typeof value === 'boolean') return value;
      if (typeof value === 'string') return value === 'true' || value === '1';
      return Boolean(value);
    };

    const validatedData = createAuditSchema.parse({
      bookingId: parseNumber(req.body.bookingId),
      cleanliness: parseNumber(req.body.cleanliness),
      timeliness: parseNumber(req.body.timeliness),
      professionalism: parseNumber(req.body.professionalism),
      completeness: parseNumber(req.body.completeness),
      overallRating: parseNumber(req.body.overallRating),
      review: req.body.review || undefined,
      issueReported: parseBoolean(req.body.issueReported),
      issueType: req.body.issueType || undefined,
      issueDescription: req.body.issueDescription || undefined,
    });

    // Get uploaded files
    const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;
    const photos = files?.photos?.filter(f => f.buffer && f.buffer.length > 0) || [];
    const issuePhotos = files?.issuePhotos?.filter(f => f.buffer && f.buffer.length > 0) || [];

    // Build audit data conditionally
    const auditData: any = {
      bookingId: validatedData.bookingId,
      userId: req.user.userId,
      cleanliness: validatedData.cleanliness,
      timeliness: validatedData.timeliness,
      professionalism: validatedData.professionalism,
      completeness: validatedData.completeness,
      overallRating: validatedData.overallRating,
      issueReported: validatedData.issueReported,
    };

    if (validatedData.review) auditData.review = validatedData.review;
    if (validatedData.issueType) auditData.issueType = validatedData.issueType;
    if (validatedData.issueDescription) auditData.issueDescription = validatedData.issueDescription;
    if (photos.length > 0) auditData.photos = photos;
    if (issuePhotos.length > 0) auditData.issuePhotos = issuePhotos;

    const audit = await createQualityAudit(auditData);

    res.status(201).json({
      success: true,
      message: 'Quality audit submitted successfully',
      data: audit,
    });
  } catch (error: any) {
    console.error('Submit audit error:', error);

    if (error instanceof z.ZodError) {
      res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
        })),
      });
      return;
    }

    res.status(400).json({
      success: false,
      message: error.message || 'Failed to submit audit',
    });
  }
};

/**
 * Get audit by booking ID
 * GET /api/v1/audits/booking/:bookingId
 * @access Private (CONSUMER, PROVIDER)
 */
export const getAudit = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Not authenticated',
      });
      return;
    }

    const bookingIdParam = Array.isArray(req.params.bookingId) 
      ? req.params.bookingId[0] 
      : req.params.bookingId;
    const bookingId = parseInt(bookingIdParam || '0');

    if (isNaN(bookingId)) {
      res.status(400).json({
        success: false,
        message: 'Invalid booking ID',
      });
      return;
    }

    const audit = await getAuditByBookingId(bookingId, req.user.userId);

    res.status(200).json({
      success: true,
      data: audit,
    });
  } catch (error: any) {
    console.error('Get audit error:', error);
    res.status(400).json({
      success: false,
      message: error.message || 'Failed to fetch audit',
    });
  }
};

/**
 * Get provider audits
 * GET /api/v1/audits/provider/:providerId
 * @access Private (PROVIDER, ADMIN)
 */
export const getProviderAuditsController = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Not authenticated',
      });
      return;
    }

    const providerIdParam = Array.isArray(req.params.providerId)
      ? req.params.providerId[0]
      : req.params.providerId;
    const providerId = parseInt(providerIdParam || '0');
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;

    if (isNaN(providerId)) {
      res.status(400).json({
        success: false,
        message: 'Invalid provider ID',
      });
      return;
    }

    const result = await getProviderAudits(providerId, page, limit);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    console.error('Get provider audits error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch audits',
    });
  }
};


/**
 * Get current provider's audits
 * GET /api/v1/audits/my-audits
 * @access Private (PROVIDER only)
 */
export const getMyAudits = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Not authenticated',
      });
      return;
    }

    if (req.user.role !== 'PROVIDER') {
      res.status(403).json({
        success: false,
        message: 'Access denied. Provider role required.',
      });
      return;
    }

    // Get provider ID
    const provider = await prisma.provider.findUnique({
      where: { userId: req.user.userId },
    });

    if (!provider) {
      res.status(404).json({
        success: false,
        message: 'Provider profile not found',
      });
      return;
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const verdict = req.query.verdict as string | undefined;

    // Build where clause
    const where: any = {
      booking: {
        providerId: provider.id,
      },
    };

    if (verdict && verdict !== 'all') {
      where.verdict = verdict.toUpperCase();
    }

    const skip = (page - 1) * limit;

    const [audits, total] = await Promise.all([
      prisma.qualityAudit.findMany({
        where,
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
      prisma.qualityAudit.count({ where }),
    ]);

    // Calculate stats
    const stats = await prisma.qualityAudit.aggregate({
      where: {
        booking: {
          providerId: provider.id,
        },
      },
      _avg: {
        averageScore: true,
        overallRating: true,
        cleanliness: true,
        timeliness: true,
        professionalism: true,
        completeness: true,
      },
    });

    const verdictCounts = await prisma.qualityAudit.groupBy({
      by: ['verdict'],
      where: {
        booking: {
          providerId: provider.id,
        },
      },
      _count: true,
    });

    res.status(200).json({
      success: true,
      data: {
        audits,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
        stats: {
          averageScore: Math.round((stats._avg.averageScore || 0) * 10) / 10,
          averageRating: Math.round((stats._avg.overallRating || 0) * 10) / 10,
          averageCleanliness: Math.round((stats._avg.cleanliness || 0) * 10) / 10,
          averageTimeliness: Math.round((stats._avg.timeliness || 0) * 10) / 10,
          averageProfessionalism: Math.round((stats._avg.professionalism || 0) * 10) / 10,
          averageCompleteness: Math.round((stats._avg.completeness || 0) * 10) / 10,
          verdictCounts: verdictCounts.reduce((acc, item) => {
            acc[item.verdict] = item._count;
            return acc;
          }, {} as Record<string, number>),
        },
      },
    });
  } catch (error: any) {
    console.error('Get my audits error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch audits',
    });
  }
};
