import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logoutLocal } from '../store/slices/authSlice';

export default function NoAccessPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logoutLocal());
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0F1014] flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center">
        {/* Icon */}
        <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
          </svg>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Account Blocked</h1>
        <p className="text-gray-500 dark:text-[#A1A1AA] mb-2">
          Your account has been deactivated by an administrator.
        </p>
        <p className="text-sm text-gray-400 dark:text-[#71717A] mb-8">
          If you believe this is a mistake, please contact our support team at{' '}
          <a href="mailto:support@urbanrozgar.in" className="text-[#FF6A3D] hover:underline">
            support@urbanrozgar.in
          </a>
        </p>

        <button
          onClick={handleLogout}
          className="px-6 py-3 bg-[#FF6A3D] text-white rounded-xl font-medium hover:bg-[#e55a2b] transition-colors"
        >
          Back to Login
        </button>
      </div>
    </div>
  );
}
