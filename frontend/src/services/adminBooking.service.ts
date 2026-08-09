import api from '../config/api';

export interface AdminBooking {
  id: number;
  status: string;
  paymentStatus: string;
  scheduledDate: string;
  scheduledTime: string;
  totalAmount: number;
  finalPayableAmount: number | null;
  paymentId: string | null;
  razorpayOrderId: string | null;
  smartBriefData: Record<string, any>;
  cancellationReason: string | null;
  createdAt: string;
  consumer: {
    name: string;
    email: string;
    phoneNumber: string | null;
  };
  provider: {
    id: number;
    user: {
      name: string;
      email: string;
    };
  };
  service: {
    title: string;
    category: {
      id: number;
      name: string;
    };
  };
  qualityAudit: {
    cleanliness: number;
    timeliness: number;
    professionalism: number;
    completeness: number;
    overallRating: number;
    averageScore: number;
    verdict: string;
    review: string | null;
  } | null;
}

export interface BookingFilters {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
  category?: string;
}

export interface RefundPayload {
  refundAmount: number;
  reason: string;
}

export const adminBookingService = {
  getBookings: async (filters?: BookingFilters) => {
    const params = new URLSearchParams();
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());
    if (filters?.status) params.append('status', filters.status);
    if (filters?.search) params.append('search', filters.search);
    if (filters?.dateFrom) params.append('dateFrom', filters.dateFrom);
    if (filters?.dateTo) params.append('dateTo', filters.dateTo);
    if (filters?.category) params.append('category', filters.category);
    const response = await api.get(`/admin/bookings?${params.toString()}`);
    return response.data;
  },

  refundBooking: async (bookingId: number, payload: RefundPayload) => {
    const response = await api.post(`/admin/bookings/${bookingId}/refund`, payload);
    return response.data;
  },

  flagDispute: async (bookingId: number, reason?: string) => {
    const response = await api.patch(`/admin/bookings/${bookingId}/flag-dispute`, { reason });
    return response.data;
  },
};
