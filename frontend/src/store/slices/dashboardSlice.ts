import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import api from '../../config/api';
import {
  ConsumerDashboardSchema,
  ProviderDashboardSchema,
  SubAdminDashboardSchema,
  AdminDashboardSchema,
} from '../../schemas/dashboard.schema';

// Types for dashboard data
interface Booking {
  id: number;
  serviceName: string;
  providerName?: string;
  consumerName?: string;
  date: string;
  time: string;
  status: string;
  amount: number;
  rating?: number;
}

interface Service {
  id: number;
  title: string;
  providerName: string;
  category: string;
  submissionDate: string;
  price: number;
  approvalStatus: string;
}

interface SkillLevel {
  currentLevel: string;
  pointsEarned: number;
  pointsToNextLevel: number;
  nextLevel: string;
}

interface Achievement {
  id: number;
  type: string;
  icon: string;
  isNew: boolean;
}

interface Message {
  id: number;
  sender: string;
  subject: string;
  preview: string;
  timestamp: string;
  isUnread: boolean;
}

interface Alert {
  id: number;
  type: string;
  message: string;
  timestamp: string;
  severity: 'low' | 'medium' | 'high';
}

interface TopService {
  id: number;
  title: string;
  bookingsCount: number;
  revenue: number;
  trend: number;
}

interface TopProvider {
  id: number;
  name: string;
  photo: string;
  earnings: number;
  rating: number;
  skillLevel: string;
}

interface RevenueTrend {
  month: string;
  revenue: number;
}

interface BookingsTrend {
  month: string;
  bookings: number;
}

// Dashboard data interfaces
interface ConsumerDashboardData {
  stats: {
    upcomingBookings: number;
    totalBookings: number;
    loyaltyPoints: number;
  };
  upcomingBookings: Booking[];
  recentBookings: Booking[];
  loyaltyData: {
    totalPoints: number;
    pointsExpiringSoon?: number;
    recentActivity: Array<{
      id: number;
      points: number;
      description: string;
      date: string;
    }>;
  };
}

interface ProviderDashboardData {
  stats: {
    pendingRequests: number;
    monthlyEarnings: number;
    averageRating: number;
    totalServices: number;
  };
  pendingRequests: Booking[];
  upcomingSchedule: Booking[];
  recentEarnings: Array<{
    id: number;
    amount: number;
    serviceName: string;
    date: string;
  }>;
  skillLevel: SkillLevel;
  achievements: Achievement[];
}

interface SubAdminDashboardData {
  stats: {
    pendingServices: number;
    flaggedServices: number;
    newMessages: number;
    approvedToday: number;
  };
  pendingServices: Service[];
  recentMessages: Message[];
}

interface AdminDashboardData {
  stats: {
    totalUsers: number;
    totalProviders: number;
    totalBookings: number;
    totalRevenue: number;
    activeServices: number;
    openDisputes: number;
  };
  revenueTrend: RevenueTrend[];
  bookingsTrend: BookingsTrend[];
  recentAlerts: Alert[];
  topServices: TopService[];
  topProviders: TopProvider[];
}

// State interface
interface DashboardState {
  consumer: {
    data: ConsumerDashboardData | null;
    isLoading: boolean;
    error: string | null;
    lastFetched: number | null;
  };
  provider: {
    data: ProviderDashboardData | null;
    isLoading: boolean;
    error: string | null;
    lastFetched: number | null;
  };
  subAdmin: {
    data: SubAdminDashboardData | null;
    isLoading: boolean;
    error: string | null;
    lastFetched: number | null;
  };
  admin: {
    data: AdminDashboardData | null;
    isLoading: boolean;
    error: string | null;
    lastFetched: number | null;
  };
}

const initialState: DashboardState = {
  consumer: {
    data: null,
    isLoading: false,
    error: null,
    lastFetched: null,
  },
  provider: {
    data: null,
    isLoading: false,
    error: null,
    lastFetched: null,
  },
  subAdmin: {
    data: null,
    isLoading: false,
    error: null,
    lastFetched: null,
  },
  admin: {
    data: null,
    isLoading: false,
    error: null,
    lastFetched: null,
  },
};

// Cache duration: 5 minutes
const CACHE_DURATION = 5 * 60 * 1000;

// Helper to check if cache is valid
const isCacheValid = (lastFetched: number | null): boolean => {
  if (!lastFetched) return false;
  return Date.now() - lastFetched < CACHE_DURATION;
};

// Async thunks for fetching dashboard data
export const fetchConsumerDashboard = createAsyncThunk(
  'dashboard/fetchConsumer',
  async (forceRefresh: boolean = false, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { dashboard: DashboardState };
      
      // Check cache
      if (!forceRefresh && isCacheValid(state.dashboard.consumer.lastFetched)) {
        return state.dashboard.consumer.data;
      }

      const { data } = await api.get('/dashboard/consumer');
      
      // Validate and transform response
      const validated = ConsumerDashboardSchema.parse(data.data);
      return validated;
    } catch (error: any) {
      console.error('Consumer dashboard fetch error:', error);
      return rejectWithValue(
        error.message || error.response?.data?.message || 'Failed to fetch consumer dashboard'
      );
    }
  }
);

export const fetchProviderDashboard = createAsyncThunk(
  'dashboard/fetchProvider',
  async (forceRefresh: boolean = false, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { dashboard: DashboardState };
      
      // Check cache
      if (!forceRefresh && isCacheValid(state.dashboard.provider.lastFetched)) {
        return state.dashboard.provider.data;
      }

      const { data } = await api.get('/dashboard/provider');
      
      // Validate and transform response
      const validated = ProviderDashboardSchema.parse(data.data);
      return validated;
    } catch (error: any) {
      console.error('Provider dashboard fetch error:', error);
      return rejectWithValue(
        error.message || error.response?.data?.message || 'Failed to fetch provider dashboard'
      );
    }
  }
);

export const fetchSubAdminDashboard = createAsyncThunk(
  'dashboard/fetchSubAdmin',
  async (forceRefresh: boolean = false, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { dashboard: DashboardState };
      
      // Check cache
      if (!forceRefresh && isCacheValid(state.dashboard.subAdmin.lastFetched)) {
        return state.dashboard.subAdmin.data;
      }

      const { data } = await api.get('/dashboard/subadmin');
      
      // Validate and transform response
      const validated = SubAdminDashboardSchema.parse(data.data);
      return validated;
    } catch (error: any) {
      console.error('Sub-admin dashboard fetch error:', error);
      return rejectWithValue(
        error.message || error.response?.data?.message || 'Failed to fetch sub-admin dashboard'
      );
    }
  }
);

export const fetchAdminDashboard = createAsyncThunk(
  'dashboard/fetchAdmin',
  async (forceRefresh: boolean = false, { getState, rejectWithValue }) => {
    try {
      const state = getState() as { dashboard: DashboardState };
      
      // Check cache
      if (!forceRefresh && isCacheValid(state.dashboard.admin.lastFetched)) {
        return state.dashboard.admin.data;
      }

      const { data } = await api.get('/dashboard/admin');
      
      // Validate and transform response
      const validated = AdminDashboardSchema.parse(data.data);
      return validated;
    } catch (error: any) {
      console.error('Admin dashboard fetch error:', error);
      return rejectWithValue(
        error.message || error.response?.data?.message || 'Failed to fetch admin dashboard'
      );
    }
  }
);

// Action thunks for booking actions
interface AcceptBookingPayload {
  bookingId: number;
}

interface RejectBookingPayload {
  bookingId: number;
  reason: string;
}

export const acceptBooking = createAsyncThunk(
  'dashboard/acceptBooking',
  async ({ bookingId }: AcceptBookingPayload, { rejectWithValue }) => {
    try {
      const { data } = await api.post(`/bookings/${bookingId}/accept`);
      return { bookingId, booking: data.data };
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to accept booking'
      );
    }
  }
);

export const rejectBooking = createAsyncThunk(
  'dashboard/rejectBooking',
  async ({ bookingId, reason }: RejectBookingPayload, { rejectWithValue }) => {
    try {
      const { data } = await api.post(`/bookings/${bookingId}/reject`, { reason });
      return { bookingId, booking: data.data };
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to reject booking'
      );
    }
  }
);

// Action thunks for service approval
interface ApproveServicePayload {
  serviceId: number;
}

interface RejectServicePayload {
  serviceId: number;
  reason: string;
}

export const approveService = createAsyncThunk(
  'dashboard/approveService',
  async ({ serviceId }: ApproveServicePayload, { rejectWithValue }) => {
    try {
      const { data } = await api.patch(`/services/${serviceId}/approve`);
      return { serviceId, service: data.data };
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to approve service'
      );
    }
  }
);

export const rejectService = createAsyncThunk(
  'dashboard/rejectService',
  async ({ serviceId, reason }: RejectServicePayload, { rejectWithValue }) => {
    try {
      const { data } = await api.patch(`/services/${serviceId}/reject`, { reason });
      return { serviceId, service: data.data };
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to reject service'
      );
    }
  }
);

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    clearDashboardError: (state, action: PayloadAction<'consumer' | 'provider' | 'subAdmin' | 'admin'>) => {
      state[action.payload].error = null;
    },
    invalidateCache: (state, action: PayloadAction<'consumer' | 'provider' | 'subAdmin' | 'admin'>) => {
      state[action.payload].lastFetched = null;
    },
    invalidateAllCaches: (state) => {
      state.consumer.lastFetched = null;
      state.provider.lastFetched = null;
      state.subAdmin.lastFetched = null;
      state.admin.lastFetched = null;
    },
  },
  extraReducers: (builder) => {
    // Consumer Dashboard
    builder
      .addCase(fetchConsumerDashboard.pending, (state) => {
        state.consumer.isLoading = true;
        state.consumer.error = null;
      })
      .addCase(fetchConsumerDashboard.fulfilled, (state, action) => {
        state.consumer.isLoading = false;
        if (action.payload) {
          state.consumer.data = action.payload as any;
          state.consumer.lastFetched = Date.now();
        }
      })
      .addCase(fetchConsumerDashboard.rejected, (state, action) => {
        state.consumer.isLoading = false;
        state.consumer.error = action.payload as string;
      });

    // Provider Dashboard
    builder
      .addCase(fetchProviderDashboard.pending, (state) => {
        state.provider.isLoading = true;
        state.provider.error = null;
      })
      .addCase(fetchProviderDashboard.fulfilled, (state, action) => {
        state.provider.isLoading = false;
        if (action.payload) {
          state.provider.data = action.payload;
          state.provider.lastFetched = Date.now();
        }
      })
      .addCase(fetchProviderDashboard.rejected, (state, action) => {
        state.provider.isLoading = false;
        state.provider.error = action.payload as string;
      });

    // Sub-Admin Dashboard
    builder
      .addCase(fetchSubAdminDashboard.pending, (state) => {
        state.subAdmin.isLoading = true;
        state.subAdmin.error = null;
      })
      .addCase(fetchSubAdminDashboard.fulfilled, (state, action) => {
        state.subAdmin.isLoading = false;
        if (action.payload) {
          state.subAdmin.data = action.payload as any;
          state.subAdmin.lastFetched = Date.now();
        }
      })
      .addCase(fetchSubAdminDashboard.rejected, (state, action) => {
        state.subAdmin.isLoading = false;
        state.subAdmin.error = action.payload as string;
      });

    // Admin Dashboard
    builder
      .addCase(fetchAdminDashboard.pending, (state) => {
        state.admin.isLoading = true;
        state.admin.error = null;
      })
      .addCase(fetchAdminDashboard.fulfilled, (state, action) => {
        state.admin.isLoading = false;
        if (action.payload) {
          state.admin.data = action.payload as any;
          state.admin.lastFetched = Date.now();
        }
      })
      .addCase(fetchAdminDashboard.rejected, (state, action) => {
        state.admin.isLoading = false;
        state.admin.error = action.payload as string;
      });

    // Accept Booking - Optimistic update
    builder
      .addCase(acceptBooking.pending, (state, action) => {
        // Optimistic update: remove from pending requests
        if (state.provider.data) {
          const bookingId = action.meta.arg.bookingId;
          state.provider.data.pendingRequests = state.provider.data.pendingRequests.filter(
            (booking) => booking.id !== bookingId
          );
          state.provider.data.stats.pendingRequests -= 1;
        }
      })
      .addCase(acceptBooking.fulfilled, (state) => {
        // Invalidate cache to fetch fresh data
        state.provider.lastFetched = null;
      })
      .addCase(acceptBooking.rejected, (state, action) => {
        // Rollback: invalidate cache and refetch
        state.provider.lastFetched = null;
        state.provider.error = action.payload as string;
      });

    // Reject Booking - Optimistic update
    builder
      .addCase(rejectBooking.pending, (state, action) => {
        // Optimistic update: remove from pending requests
        if (state.provider.data) {
          const bookingId = action.meta.arg.bookingId;
          state.provider.data.pendingRequests = state.provider.data.pendingRequests.filter(
            (booking) => booking.id !== bookingId
          );
          state.provider.data.stats.pendingRequests -= 1;
        }
      })
      .addCase(rejectBooking.fulfilled, (state) => {
        // Invalidate cache to fetch fresh data
        state.provider.lastFetched = null;
      })
      .addCase(rejectBooking.rejected, (state, action) => {
        // Rollback: invalidate cache and refetch
        state.provider.lastFetched = null;
        state.provider.error = action.payload as string;
      });

    // Approve Service - Optimistic update
    builder
      .addCase(approveService.pending, (state, action) => {
        // Optimistic update: remove from pending services
        if (state.subAdmin.data) {
          const serviceId = action.meta.arg.serviceId;
          state.subAdmin.data.pendingServices = state.subAdmin.data.pendingServices.filter(
            (service) => service.id !== serviceId
          );
          state.subAdmin.data.stats.pendingServices -= 1;
          state.subAdmin.data.stats.approvedToday += 1;
        }
      })
      .addCase(approveService.fulfilled, (state) => {
        // Invalidate cache to fetch fresh data
        state.subAdmin.lastFetched = null;
      })
      .addCase(approveService.rejected, (state, action) => {
        // Rollback: invalidate cache and refetch
        state.subAdmin.lastFetched = null;
        state.subAdmin.error = action.payload as string;
      });

    // Reject Service - Optimistic update
    builder
      .addCase(rejectService.pending, (state, action) => {
        // Optimistic update: remove from pending services
        if (state.subAdmin.data) {
          const serviceId = action.meta.arg.serviceId;
          state.subAdmin.data.pendingServices = state.subAdmin.data.pendingServices.filter(
            (service) => service.id !== serviceId
          );
          state.subAdmin.data.stats.pendingServices -= 1;
        }
      })
      .addCase(rejectService.fulfilled, (state) => {
        // Invalidate cache to fetch fresh data
        state.subAdmin.lastFetched = null;
      })
      .addCase(rejectService.rejected, (state, action) => {
        // Rollback: invalidate cache and refetch
        state.subAdmin.lastFetched = null;
        state.subAdmin.error = action.payload as string;
      });
  },
});

export const { clearDashboardError, invalidateCache, invalidateAllCaches } = dashboardSlice.actions;
export default dashboardSlice.reducer;
