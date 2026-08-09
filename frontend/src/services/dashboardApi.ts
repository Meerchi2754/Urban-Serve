import api from '../config/api';

export const dashboardApi = {
  // Fetch dashboard data by role
  fetchConsumerDashboard: async () => {
    const { data } = await api.get('/dashboard/consumer');
    return data.data;
  },

  fetchProviderDashboard: async () => {
    const { data } = await api.get('/dashboard/provider');
    return data.data;
  },

  fetchSubAdminDashboard: async () => {
    const { data } = await api.get('/dashboard/subadmin');
    return data.data;
  },

  fetchAdminDashboard: async () => {
    const { data } = await api.get('/dashboard/admin');
    return data.data;
  },
};

export default dashboardApi;
