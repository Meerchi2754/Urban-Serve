import api from '../config/api';

export const analyticsApi = {
  // Fetch revenue trend data
  fetchRevenueTrend: async (months: number = 12) => {
    const { data } = await api.get(`/analytics/revenue?months=${months}`);
    return data.data;
  },

  // Fetch bookings trend data
  fetchBookingsTrend: async (months: number = 6) => {
    const { data } = await api.get(`/analytics/bookings?months=${months}`);
    return data.data;
  },

  // Fetch top services
  fetchTopServices: async (limit: number = 5) => {
    const { data } = await api.get(`/analytics/top-services?limit=${limit}`);
    return data.data;
  },

  // Fetch top providers
  fetchTopProviders: async (limit: number = 5) => {
    const { data } = await api.get(`/analytics/top-providers?limit=${limit}`);
    return data.data;
  },

  // Fetch recent alerts
  fetchRecentAlerts: async (limit: number = 5) => {
    const { data } = await api.get(`/analytics/alerts/recent?limit=${limit}`);
    return data.data;
  },
};

export default analyticsApi;
