import { useEffect, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';
import LoadingState from '../dashboard/LoadingState';

interface AuthGuardProps {
  children: ReactNode;
  redirectTo?: string;
}

/**
 * AuthGuard - Simple authentication guard without role checking
 * Redirects to login if user is not authenticated
 */
const AuthGuard = ({ children, redirectTo = '/login' }: AuthGuardProps) => {
  const navigate = useNavigate();
  const { user, isLoading } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (!isLoading && !user) {
      navigate(redirectTo);
    }
  }, [user, isLoading, navigate, redirectTo]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0F1014] flex items-center justify-center">
        <LoadingState />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return <>{children}</>;
};

export default AuthGuard;
