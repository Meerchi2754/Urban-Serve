import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../store/store';
import {
  fetchConsumerDashboard,
  fetchProviderDashboard,
  fetchSubAdminDashboard,
  fetchAdminDashboard,
} from '../store/slices/dashboardSlice';

type DashboardRole = 'CONSUMER' | 'PROVIDER' | 'SUB_ADMIN' | 'ADMIN';

export const useDashboardData = (role: DashboardRole, autoFetch: boolean = true) => {
  const dispatch = useDispatch<AppDispatch>();
  
  const dashboardState = useSelector((state: RootState) => {
    switch (role) {
      case 'CONSUMER':
        return state.dashboard.consumer;
      case 'PROVIDER':
        return state.dashboard.provider;
      case 'SUB_ADMIN':
        return state.dashboard.subAdmin;
      case 'ADMIN':
        return state.dashboard.admin;
      default:
        return state.dashboard.consumer;
    }
  });

  const fetchDashboard = (forceRefresh: boolean = false) => {
    switch (role) {
      case 'CONSUMER':
        return dispatch(fetchConsumerDashboard(forceRefresh));
      case 'PROVIDER':
        return dispatch(fetchProviderDashboard(forceRefresh));
      case 'SUB_ADMIN':
        return dispatch(fetchSubAdminDashboard(forceRefresh));
      case 'ADMIN':
        return dispatch(fetchAdminDashboard(forceRefresh));
      default:
        return dispatch(fetchConsumerDashboard(forceRefresh));
    }
  };

  useEffect(() => {
    if (autoFetch) {
      fetchDashboard();
    }
  }, [role, autoFetch]);

  return {
    data: dashboardState.data,
    isLoading: dashboardState.isLoading,
    error: dashboardState.error,
    lastFetched: dashboardState.lastFetched,
    refetch: () => fetchDashboard(true),
  };
};

export default useDashboardData;
