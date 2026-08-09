import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Provider Management
 */
export const getProviders = async (params: {
  page?: number;
  limit?: number;
  search?: string;
  skillLevel?: string;
  status?: string;
}) => {
  const response = await api.get('/admin/providers', { params });
  return response.data.data;
};

export const getProviderDetails = async (providerId: number) => {
  const response = await api.get(`/admin/providers/${providerId}`);
  return response.data.data;
};

export const updateProviderStatus = async (providerId: number, isActive: boolean, reason?: string) => {
  const response = await api.patch(`/admin/providers/${providerId}/status`, {
    isActive,
    reason,
  });
  return response.data.data;
};

export const getFlaggedProviders = async (params: {
  page?: number;
  limit?: number;
  status?: string;
}) => {
  const response = await api.get('/admin/providers/flagged', { params });
  return response.data.data;
};

export const resolveFlaggedProvider = async (
  providerId: number,
  action: 'CLEAR' | 'SUSPEND' | 'WARN',
  notes: string
) => {
  const response = await api.post(`/admin/providers/${providerId}/resolve`, {
    action,
    notes,
  });
  return response.data.data;
};

/**
 * Service Management
 */
export const getServices = async (params: {
  page?: number;
  limit?: number;
  search?: string;
  approvalStatus?: string;
  categoryId?: number;
}) => {
  const response = await api.get('/admin/services', { params });
  return response.data.data;
};

export const approveService = async (serviceId: number) => {
  const response = await api.post(`/admin/services/${serviceId}/approve`);
  return response.data.data;
};

export const rejectService = async (serviceId: number, reason: string) => {
  const response = await api.post(`/admin/services/${serviceId}/reject`, { reason });
  return response.data.data;
};

/**
 * Booking Management
 */
export const getBookings = async (params: {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
}) => {
  const response = await api.get('/admin/bookings', { params });
  return response.data.data;
};

/**
 * User Management
 */
export const getUsers = async (params: {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
}) => {
  const response = await api.get('/admin/users', { params });
  return response.data.data;
};

export const updateUserStatus = async (userId: number, isActive: boolean, reason?: string) => {
  const response = await api.patch(`/admin/users/${userId}/status`, {
    isActive,
    reason,
  });
  return response.data.data;
};

/**
 * System Statistics
 */
export const getSystemStats = async () => {
  const response = await api.get('/admin/stats');
  return response.data.data;
};

/**
 * Dispute Management
 */
export const getDisputes = async (params: {
  page?: number;
  limit?: number;
  status?: string;
}) => {
  const response = await api.get('/admin/disputes', { params });
  return response.data.data;
};

export const resolveDispute = async (
  disputeId: number,
  resolution: string,
  action: 'RESOLVED' | 'DISMISSED'
) => {
  const response = await api.post(`/admin/disputes/${disputeId}/resolve`, {
    resolution,
    action,
  });
  return response.data.data;
};

export const adminService = {
  getProviders,
  getProviderDetails,
  updateProviderStatus,
  getFlaggedProviders,
  resolveFlaggedProvider,
  getServices,
  approveService,
  rejectService,
  getBookings,
  getUsers,
  updateUserStatus,
  getSystemStats,
  getDisputes,
  resolveDispute,
};
