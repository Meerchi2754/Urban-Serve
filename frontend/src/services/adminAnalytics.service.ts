import api from '../config/api';

export const adminAnalyticsService = {
  getRevenue: async (period = 12) => {
    const res = await api.get(`/analytics/admin/revenue?period=${period}`);
    return res.data.data;
  },
  getUsers: async (period = 12) => {
    const res = await api.get(`/analytics/admin/users?period=${period}`);
    return res.data.data;
  },
  getBookings: async (period = 6) => {
    const res = await api.get(`/analytics/admin/bookings?period=${period}`);
    return res.data.data;
  },
  getQuality: async (period = 6) => {
    const res = await api.get(`/analytics/admin/quality?period=${period}`);
    return res.data.data;
  },
  getTopPerformers: async () => {
    const res = await api.get('/analytics/admin/top-performers');
    return res.data.data;
  },
};
