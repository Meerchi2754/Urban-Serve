import api from '../config/api';

export interface UserFilters {
  page?: number;
  limit?: number;
  search?: string;
  role?: 'CONSUMER' | 'PROVIDER' | 'ADMIN' | 'SUB_ADMIN';
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  phoneNumber: string | null;
  city: string | null;
  isActive: boolean;
  isVerified: boolean;
  createdAt: string;
  lastLogin: string | null;
  provider?: {
    id: number;
    skillLevel: string;
    confidenceScore: number;
  };
  _count: {
    consumerBookings: number;
  };
}

export const userManagementService = {
  getUsers: async (filters?: UserFilters) => {
    const params = new URLSearchParams();
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());
    if (filters?.search) params.append('search', filters.search);
    if (filters?.role) params.append('role', filters.role);
    const response = await api.get(`/admin/users?${params.toString()}`);
    return response.data;
  },

  updateUserStatus: async (userId: number, isActive: boolean, reason?: string) => {
    const response = await api.patch(`/admin/users/${userId}/status`, { isActive, reason });
    return response.data;
  },

  bulkUpdateStatus: async (userIds: number[], isActive: boolean, reason?: string) => {
    const promises = userIds.map(id =>
      api.patch(`/admin/users/${id}/status`, { isActive, reason })
    );
    return Promise.all(promises);
  },

  getUserDetail: async (userId: number) => {
    const response = await api.get(`/admin/users/${userId}/detail`);
    return response.data;
  },

  toggleUser: async (userId: number) => {
    const response = await api.patch(`/admin/users/${userId}/toggle`);
    return response.data;
  },

  deleteUser: async (userId: number) => {
    const response = await api.delete(`/admin/users/${userId}`);
    return response.data;
  },
};
