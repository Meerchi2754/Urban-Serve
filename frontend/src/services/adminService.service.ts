import api from '../config/api';

export interface ServiceFilters {
  page?: number;
  limit?: number;
  search?: string;
  approvalStatus?: 'PENDING' | 'APPROVED' | 'REJECTED';
  categoryId?: number;
}

export interface AdminService {
  id: number;
  title: string;
  description: string;
  basePrice: number;
  images: string[];
  isApproved: boolean;
  isActive: boolean;
  approvalStatus: string;
  createdAt: string;
  provider: {
    id: number;
    user: {
      name: string;
      email: string;
    };
  };
  category: {
    id: number;
    name: string;
  };
  _count: {
    bookings: number;
  };
}

export const adminServiceService = {
  // Get all services with filters
  getServices: async (filters?: ServiceFilters) => {
    const params = new URLSearchParams();
    
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());
    if (filters?.search) params.append('search', filters.search);
    if (filters?.approvalStatus) params.append('approvalStatus', filters.approvalStatus);
    if (filters?.categoryId) params.append('categoryId', filters.categoryId.toString());

    const response = await api.get(`/admin/services?${params.toString()}`);
    return response.data;
  },

  // Toggle service visibility (admin)
  toggleServiceStatus: async (serviceId: number) => {
    const response = await api.patch(`/admin/services/${serviceId}/toggle-visibility`);
    return response.data;
  },

  // Delete service
  deleteService: async (serviceId: number) => {
    const response = await api.delete(`/services/${serviceId}`);
    return response.data;
  },

  // Approve service
  approveService: async (serviceId: number) => {
    const response = await api.post(`/admin/services/${serviceId}/approve`);
    return response.data;
  },

  // Reject service
  rejectService: async (serviceId: number, reason: string) => {
    const response = await api.post(`/admin/services/${serviceId}/reject`, { reason });
    return response.data;
  },

  // Bulk operations
  bulkToggle: async (serviceIds: number[]) => {
    const promises = serviceIds.map(id => api.patch(`/admin/services/${id}/toggle-visibility`));
    return Promise.all(promises);
  },

  bulkDelete: async (serviceIds: number[]) => {
    const promises = serviceIds.map(id => api.delete(`/services/${id}`));
    return Promise.all(promises);
  },

  bulkApprove: async (serviceIds: number[]) => {
    const results = await Promise.allSettled(
      serviceIds.map(id => api.post(`/admin/services/${id}/approve`))
    );
    
    const successful = results.filter(r => r.status === 'fulfilled').length;
    const failed = results.filter(r => r.status === 'rejected').length;
    
    return {
      successful,
      failed,
      total: serviceIds.length,
    };
  },
};
