import { z } from 'zod';

// Base schemas
const BookingSchema = z.object({
  id: z.number(),
  serviceName: z.string(),
  providerName: z.string().optional(),
  consumerName: z.string().optional(),
  date: z.string(),
  time: z.string(),
  status: z.string(),
  amount: z.number(),
  rating: z.number().optional(),
});

const ServiceSchema = z.object({
  id: z.number(),
  title: z.string(),
  providerName: z.string(),
  category: z.string(),
  submissionDate: z.string(),
  price: z.number(),
  approvalStatus: z.string().optional(),
});

const SkillLevelSchema = z.object({
  currentLevel: z.string(),
  pointsEarned: z.number(),
  pointsToNextLevel: z.number(),
  nextLevel: z.string(),
});

const MessageSchema = z.object({
  id: z.number(),
  sender: z.string(),
  subject: z.string(),
  preview: z.string(),
  timestamp: z.string(),
  isUnread: z.boolean(),
});

const AlertSchema = z.object({
  id: z.number(),
  type: z.string(),
  message: z.string(),
  timestamp: z.string(),
  severity: z.enum(['low', 'medium', 'high']),
});

// Consumer Dashboard Schema
export const ConsumerDashboardSchema = z.object({
  stats: z.object({
    upcomingBookings: z.number().default(0),
    totalBookings: z.number().default(0),
    loyaltyPoints: z.number().default(0),
  }),
  upcomingBookings: z.array(BookingSchema).default([]),
  recentBookings: z.array(BookingSchema).default([]),
  loyaltyData: z.object({
    totalPoints: z.number().default(0),
    pointsExpiringSoon: z.number().optional(),
    recentActivity: z.array(z.object({
      id: z.number(),
      points: z.number(),
      description: z.string(),
      date: z.string(),
    })).default([]),
  }).optional(),
});

// Provider Dashboard Schema
export const ProviderDashboardSchema = z.object({
  stats: z.object({
    pendingRequests: z.number().default(0),
    monthlyEarnings: z.number().default(0),
    averageRating: z.number().default(0),
    totalServices: z.number().default(0),
  }),
  pendingRequests: z.array(BookingSchema).default([]),
  upcomingSchedule: z.array(BookingSchema).default([]),
  recentEarnings: z.array(z.object({
    id: z.number(),
    amount: z.number(),
    serviceName: z.string(),
    date: z.string(),
  })).default([]),
  skillLevel: SkillLevelSchema,
  achievements: z.array(z.object({
    id: z.number(),
    type: z.string(),
    icon: z.string(),
    isNew: z.boolean(),
  })).default([]),
});

// Sub-Admin Dashboard Schema
export const SubAdminDashboardSchema = z.object({
  stats: z.object({
    pendingServices: z.number().default(0),
    flaggedServices: z.number().default(0),
    newMessages: z.number().default(0),
    approvedToday: z.number().default(0),
  }),
  pendingServices: z.array(ServiceSchema).default([]),
  recentMessages: z.array(MessageSchema).default([]),
});

// Admin Dashboard Schema
export const AdminDashboardSchema = z.object({
  stats: z.object({
    totalUsers: z.number().default(0),
    totalProviders: z.number().default(0),
    totalBookings: z.number().default(0),
    totalRevenue: z.number().default(0),
    gmv: z.number().default(0),
    platformGrossRevenue: z.number().default(0),
    platformNetRevenue: z.number().default(0),
    providerEarnings: z.number().default(0),
    activeServices: z.number().default(0),
    openDisputes: z.number().default(0),
  }),
  revenueTrend: z.array(z.object({
    month: z.string(),
    revenue: z.number(),
  })).default([]),
  bookingsTrend: z.array(z.object({
    month: z.string(),
    bookings: z.number(),
  })).default([]),
  recentAlerts: z.array(AlertSchema).default([]),
  topServices: z.array(z.object({
    id: z.number(),
    title: z.string(),
    bookingsCount: z.number(),
    revenue: z.number(),
    trend: z.enum(['up', 'down', 'stable']),
  })).default([]),
  topProviders: z.array(z.object({
    id: z.number(),
    name: z.string(),
    photo: z.string().optional(),
    earnings: z.number(),
    rating: z.number(),
    skillLevel: z.string(),
  })).default([]),
});

// Type exports
export type ConsumerDashboardData = z.infer<typeof ConsumerDashboardSchema>;
export type ProviderDashboardData = z.infer<typeof ProviderDashboardSchema>;
export type SubAdminDashboardData = z.infer<typeof SubAdminDashboardSchema>;
export type AdminDashboardData = z.infer<typeof AdminDashboardSchema>;
