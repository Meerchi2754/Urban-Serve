import { Outlet } from 'react-router-dom';
import DashboardLayout from '../components/dashboard/DashboardLayout';

/**
 * Dashboard Wrapper Component
 * Wraps all dashboard pages with the persistent layout
 * Uses <Outlet/> to render nested routes
 */
const DashboardWrapper = () => {
  return (
    <DashboardLayout>
      <Outlet />
    </DashboardLayout>
  );
};

export default DashboardWrapper;
