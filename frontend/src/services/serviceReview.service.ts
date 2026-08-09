import api from '../config/api';

export interface ServiceReviewFilters {
  status?: 'pending' | 'approved' | 'rejected';
  categoryId?: number;
  search?: string;
}

export interface ServiceForReview {
  id: number;
  title: string;
  description: string;
  basePrice: number;
  images: string[];
  tags: string[];
  pricingNote: string | null;
  minBookingHours: number;
  isApproved: boolean;
  isActive: boolean;
  createdAt: string;
  category: {
    id: number;
    name: string;
  };
  provider: {
    id: number;
    user: {
      id: number;
      name: string;
      email: string;
      city: string | null;
    };
    totalServices: number;
    confidenceScore: number;
  };
  _count: {
    bookings: number;
  };
}

export const serviceReviewService = {
  // Get services for review with filters
  getServicesForReview: async (filters?: ServiceReviewFilters) => {
    const params = new URLSearchParams();
    
    if (filters?.status === 'pending') {
      params.append('isApproved', 'false');
    } else if (filters?.status === 'approved') {
      params.append('isApproved', 'true');
    }
    
    if (filters?.categoryId) {
      params.append('categoryId', filters.categoryId.toString());
    }
    
    if (filters?.search) {
      params.append('search', filters.search);
    }

    const response = await api.get(`/services?${params.toString()}`);
    return response.data;
  },

  // Get single service detail
  getServiceDetail: async (serviceId: number) => {
    const response = await api.get(`/services/${serviceId}`);
    return response.data;
  },

  // Approve service
  approveService: async (serviceId: number) => {
    const response = await api.patch(`/services/${serviceId}/approve`);
    return response.data;
  },

  // Reject service
  rejectService: async (serviceId: number, reason: string) => {
    const response = await api.patch(`/services/${serviceId}/reject`, { reason });
    return response.data;
  },

  // Bulk approve services
  bulkApprove: async (serviceIds: number[]) => {
    const promises = serviceIds.map(id => api.patch(`/services/${id}/approve`));
    return Promise.all(promises);
  },

  // Bulk reject services
  bulkReject: async (serviceIds: number[], reason: string) => {
    const promises = serviceIds.map(id => 
      api.patch(`/services/${id}/reject`, { reason })
    );
    return Promise.all(promises);
  },
};
