import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { login, clearError } from '../store/slices/authSlice';
import toast from 'react-hot-toast';
import { Eye, EyeOff, LogIn, Mail, Lock, Sun, Moon, Home } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function LoginPage() {
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    dispatch(clearError());

    // Validate all required fields
    if (!formData.email || !formData.password) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (!formData.email.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }

    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    try {
      const result = await dispatch(login(formData)).unwrap();
      toast.success('Login successful!');
      
      // Redirect based on role
      const role = result.user.role;
      if (role === 'ADMIN') navigate('/admin/dashboard');
      else if (role === 'SUB_ADMIN') navigate('/subadmin/dashboard');
      else if (role === 'PROVIDER') navigate('/provider/dashboard');
      else navigate('/consumer/dashboard');
    } catch (err: any) {
      toast.error(err || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0E0F12] flex items-center justify-center p-4 relative">
      {/* Theme Toggle */}
      <button
        onClick={toggleTheme}
        className="fixed top-6 right-6 p-2 rounded-lg bg-white dark:bg-[#151821] text-gray-500 dark:text-[#A1A1AA] hover:text-gray-900 dark:hover:text-white transition-colors border border-gray-200 dark:border-[#2A2D3A] shadow-sm z-50"
        title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      >
        {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
      </button>

      {/* Home Button */}
      <Link
        to="/"
        className="fixed top-6 left-6 p-2 rounded-lg bg-white dark:bg-[#151821] text-gray-500 dark:text-[#A1A1AA] hover:text-gray-900 dark:hover:text-white transition-colors border border-gray-200 dark:border-[#2A2D3A] shadow-sm z-50 flex items-center gap-2"
        title="Go to Home"
      >
        <Home className="w-5 h-5" />
        <span className="text-sm font-medium hidden sm:inline">Home</span>
      </Link>
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-48 w-96 h-96 bg-[#FF6A3D] opacity-10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-48 w-96 h-96 bg-[#2EE6A6] opacity-10 rounded-full blur-3xl" />
      </div>

      {/* Login Card */}
      <div className="relative w-full max-w-md">
        <div className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-2xl p-8 shadow-2xl">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-[#F5F5F7] mb-2">Welcome Back</h1>
            <p className="text-gray-500 dark:text-[#A1A1AA]">Sign in to your Urban Rozgar account</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Field */}
            <div>
              <label className="block text-sm font-medium text-gray-900 dark:text-[#F5F5F7] mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 dark:text-[#A1A1AA]" />
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-[#0E0F12] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-[#F5F5F7] placeholder-[#A1A1AA] focus:outline-none focus:border-[#FF6A3D] transition-colors"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-sm font-medium text-gray-900 dark:text-[#F5F5F7] mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 dark:text-[#A1A1AA]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full pl-11 pr-12 py-3 bg-gray-50 dark:bg-[#0E0F12] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-[#F5F5F7] placeholder-[#A1A1AA] focus:outline-none focus:border-[#FF6A3D] transition-colors"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-[#A1A1AA] hover:text-gray-900 dark:text-[#F5F5F7] transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Forgot Password Link */}
            <div className="flex justify-end">
              <Link
                to="/forgot-password"
                className="text-sm text-[#FF6A3D] hover:text-[#FF8A5D] transition-colors"
              >
                Forgot password?
              </Link>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#FF6A3D] hover:bg-[#FF8A5D] text-white font-semibold py-3 px-4 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  Sign In
                </>
              )}
            </button>
          </form>

          {/* Register Link */}
          <div className="mt-6 text-center">
            <p className="text-gray-500 dark:text-[#A1A1AA]">
              Don't have an account?{' '}
              <Link
                to="/register"
                className="text-[#FF6A3D] hover:text-[#FF8A5D] font-semibold transition-colors"
              >
                Create Account
              </Link>
            </p>
          </div>

          {/* Quick Login (Development) */}
          <div className="mt-6 pt-6 border-t border-gray-200 dark:border-[#2A2D3A]">
            <p className="text-xs text-gray-500 dark:text-[#A1A1AA] text-center mb-3">Quick Login (Dev)</p>
            <div className="flex gap-2">
              <button
                onClick={() => setFormData({ email: 'admin@urbanserve.com', password: 'admin123' })}
                className="flex-1 text-xs py-2 px-3 bg-gray-50 dark:bg-[#0E0F12] border border-gray-200 dark:border-[#2A2D3A] rounded text-gray-500 dark:text-[#A1A1AA] hover:text-gray-900 dark:hover:text-[#F5F5F7] hover:border-[#FF6A3D] transition-colors"
              >
                Admin
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
