import { useEffect, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';
import LoadingState from '../dashboard/LoadingState';

interface RoleGuardProps {
  allowedRoles: string[];
  children: ReactNode;
  redirectTo?: string;
}

const RoleGuard = ({ allowedRoles, children, redirectTo }: RoleGuardProps) => {
  const navigate = useNavigate();
  const { user, isLoading } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (!isLoading && !user) {
      navigate('/login');
      return;
    }

    if (!isLoading && user && !allowedRoles.includes(user.role)) {
      // Redirect to appropriate dashboard based on user role
      const dashboardMap: Record<string, string> = {
        CONSUMER: '/consumer-dashboard',
        PROVIDER: '/provider-dashboard',
        SUB_ADMIN: '/subadmin-dashboard',
        ADMIN: '/admin-dashboard',
      };
      
      navigate(redirectTo || dashboardMap[user.role] || '/');
    }
  }, [user, isLoading, allowedRoles, navigate, redirectTo]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0F1014] flex items-center justify-center">
        <LoadingState />
      </div>
    );
  }

  if (!user || !allowedRoles.includes(user.role)) {
    return null;
  }

  return <>{children}</>;
};

export default RoleGuard;
