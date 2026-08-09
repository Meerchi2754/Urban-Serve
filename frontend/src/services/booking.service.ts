import api from '../config/api';

export interface CreateBookingRequest {
  serviceId: number;
  scheduledDate: string;
  scheduledTime: string;
  smartBriefData: {
    spaceSize: string;
    requirements: string[];
    serviceHistory: string;
    desiredOutcome: string;
  };
  loyaltyPointsUsed?: number;
}

export interface Booking {
  id: number;
  consumerId: number;
  serviceId: number;
  providerId: number;
  status: string;
  scheduledDate: string;
  scheduledTime: string;
  totalAmount: number;
  loyaltyDiscountAmount: number;
  finalPayableAmount: number | null;
  smartBriefData: any;
  paymentStatus: string;
  paymentId: string | null;
  razorpayOrderId: string | null;
  loyaltyPointsUsed: number;
  cancellationReason?: string | null;
  createdAt: string;
  updatedAt: string;
  consumer?: any;
  service?: any;
  provider?: any;
  qualityAudit?: any;
}

export const bookingService = {
  /**
   * Create a new booking
   */
  createBooking: async (data: CreateBookingRequest): Promise<Booking> => {
    const response = await api.post('/bookings', data);
    return response.data.data;
  },

  /**
   * Get all bookings with filters
   */
  getAllBookings: async (params?: {
    status?: 'all' | 'upcoming' | 'completed' | 'cancelled';
    page?: number;
    limit?: number;
  }): Promise<{ bookings: Booking[]; pagination: any }> => {
    const response = await api.get('/bookings', { params });
    return response.data.data;
  },

  /**
   * Get booking by ID
   */
  getBookingById: async (bookingId: number): Promise<Booking> => {
    const response = await api.get(`/bookings/${bookingId}`);
    return response.data.data;
  },

  /**
   * Cancel booking
   */
  cancelBooking: async (bookingId: number, reason: string) => {
    const response = await api.post(`/bookings/${bookingId}/cancel`, { reason });
    return response.data;
  },

  /**
   * Apply loyalty points to an existing booking (before payment)
   */
  applyLoyaltyPoints: async (bookingId: number, loyaltyPointsToRedeem: number): Promise<Booking> => {
    const response = await api.post(`/bookings/${bookingId}/apply-loyalty`, {
      loyaltyPointsToRedeem,
    });
    return response.data.data;
  },

  /**
   * Get upcoming bookings
   */
  getUpcomingBookings: async (limit?: number): Promise<Booking[]> => {
    const response = await api.get('/bookings/upcoming', {
      params: { limit },
    });
    return response.data.data;
  },

  /**
   * Get recent bookings
   */
  getRecentBookings: async (limit?: number): Promise<Booking[]> => {
    const response = await api.get('/bookings/recent', {
      params: { limit },
    });
    return response.data.data;
  },

  /**
   * Accept booking (Provider)
   */
  acceptBooking: async (bookingId: number) => {
    const response = await api.post(`/bookings/${bookingId}/accept`);
    return response.data;
  },

  /**
   * Reject booking (Provider)
   */
  rejectBooking: async (bookingId: number, reason: string) => {
    const response = await api.post(`/bookings/${bookingId}/reject`, { reason });
    return response.data;
  },

  /**
   * Get busy slots for a service on a specific date
   */
  getBusySlots: async (serviceId: number, date: string): Promise<string[]> => {
    const response = await api.get('/bookings/busy-slots', {
      params: { serviceId, date },
    });
    return response.data.data;
  },
};
