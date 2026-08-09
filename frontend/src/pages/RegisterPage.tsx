import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { register, clearError } from '../store/slices/authSlice';
import toast from 'react-hot-toast';
import { Eye, EyeOff, UserPlus, Mail, Lock, User, Phone, MapPin, Briefcase, Sun, Moon, Home } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function RegisterPage() {
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((state) => state.auth);

  const [step, setStep] = useState(1);
  const [role, setRole] = useState<'CONSUMER' | 'PROVIDER'>('CONSUMER');
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    name: '',
    password: '',
    confirmPassword: '',
    phoneNumber: '',
    city: '',
    bio: '',
    expertise: [] as string[],
    serviceAreas: [] as string[],
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    dispatch(clearError());

    // Validate required fields for step 2
    if (step === 2) {
      if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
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

      if (formData.password !== formData.confirmPassword) {
        toast.error('Passwords do not match');
        return;
      }
    }

    try {
      const submitData: any = {
        email: formData.email,
        name: formData.name,
        password: formData.password,
        role,
        phoneNumber: formData.phoneNumber || undefined,
        city: formData.city || undefined,
      };

      if (role === 'PROVIDER') {
        submitData.bio = formData.bio || undefined;
        submitData.expertise = formData.expertise.length > 0 ? formData.expertise : undefined;
        submitData.serviceAreas = formData.serviceAreas.length > 0 ? formData.serviceAreas : undefined;
      }

      await dispatch(register(submitData)).unwrap();
      toast.success('Registration successful! Welcome to Urban Rozgar');
      
      // Redirect based on role
      if (role === 'PROVIDER') navigate('/provider/dashboard');
      else navigate('/consumer/dashboard');
    } catch (err: any) {
      toast.error(err || 'Registration failed');
    }
  };

  const addExpertise = (skill: string) => {
    if (skill && !formData.expertise.includes(skill)) {
      setFormData({ ...formData, expertise: [...formData.expertise, skill] });
    }
  };

  const removeExpertise = (skill: string) => {
    setFormData({ ...formData, expertise: formData.expertise.filter(s => s !== skill) });
  };

  const addServiceArea = (area: string) => {
    if (area && !formData.serviceAreas.includes(area)) {
      setFormData({ ...formData, serviceAreas: [...formData.serviceAreas, area] });
    }
  };

  const removeServiceArea = (area: string) => {
    setFormData({ ...formData, serviceAreas: formData.serviceAreas.filter(a => a !== area) });
  };

  const validateStep2 = () => {
    if (!formData.name.trim()) {
      toast.error('Please enter your full name');
      return false;
    }
    if (!formData.email.trim()) {
      toast.error('Please enter your email address');
      return false;
    }
    if (!formData.email.includes('@')) {
      toast.error('Please enter a valid email address');
      return false;
    }
    if (!formData.password) {
      toast.error('Please enter a password');
      return false;
    }
    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return false;
    }
    if (!formData.confirmPassword) {
      toast.error('Please confirm your password');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return false;
    }
    return true;
  };

  const handleStep2Continue = () => {
    if (validateStep2()) {
      if (role === 'PROVIDER') {
        setStep(3);
      } else {
        handleSubmit(new Event('submit') as any);
      }
    }
  };

  const validateStep3 = () => {
    // For provider registration, bio, expertise, and service areas are optional
    // but we can add warnings if they're empty
    if (!formData.bio.trim() && formData.expertise.length === 0 && formData.serviceAreas.length === 0) {
      toast.error('Please provide at least your bio, expertise, or service areas to help customers find you');
      return false;
    }
    return true;
  };

  const handleStep3Submit = (e: any) => {
    e.preventDefault();
    if (validateStep3()) {
      handleSubmit(e);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0E0F12] flex items-center justify-center p-4 py-12 relative">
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

      {/* Register Card */}
      <div className="relative w-full max-w-2xl">
        <div className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-2xl p-8 shadow-2xl">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-[#F5F5F7] mb-2">Create Account</h1>
            <p className="text-gray-500 dark:text-[#A1A1AA]">Join Urban Rozgar today</p>
          </div>

          {/* Progress Steps */}
          <div className="flex items-center justify-center mb-8">
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${step >= 1 ? 'bg-[#FF6A3D] text-white' : 'bg-gray-100 dark:bg-[#2A2D3A] text-gray-500 dark:text-[#A1A1AA]'}`}>
                1
              </div>
              <div className={`w-16 h-1 ${step >= 2 ? 'bg-[#FF6A3D]' : 'bg-gray-100 dark:bg-[#2A2D3A]'}`} />
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${step >= 2 ? 'bg-[#FF6A3D] text-white' : 'bg-gray-100 dark:bg-[#2A2D3A] text-gray-500 dark:text-[#A1A1AA]'}`}>
                2
              </div>
              {role === 'PROVIDER' && (
                <>
                  <div className={`w-16 h-1 ${step >= 3 ? 'bg-[#FF6A3D]' : 'bg-gray-100 dark:bg-[#2A2D3A]'}`} />
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${step >= 3 ? 'bg-[#FF6A3D] text-white' : 'bg-gray-100 dark:bg-[#2A2D3A] text-gray-500 dark:text-[#A1A1AA]'}`}>
                    3
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Step 1: Role Selection */}
            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-900 dark:text-[#F5F5F7] mb-4">
                    I want to...
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setRole('CONSUMER')}
                      className={`p-6 rounded-xl border-2 transition-all ${
                        role === 'CONSUMER'
                          ? 'border-[#FF6A3D] bg-[#FF6A3D]/10'
                          : 'border-gray-200 dark:border-[#2A2D3A] hover:border-[#FF6A3D]/50'
                      }`}
                    >
                      <User className="w-8 h-8 text-[#FF6A3D] mx-auto mb-3" />
                      <h3 className="text-gray-900 dark:text-[#F5F5F7] font-semibold mb-1">Book Services</h3>
                      <p className="text-gray-500 dark:text-[#A1A1AA] text-sm">I need home services</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('PROVIDER')}
                      className={`p-6 rounded-xl border-2 transition-all ${
                        role === 'PROVIDER'
                          ? 'border-[#FF6A3D] bg-[#FF6A3D]/10'
                          : 'border-gray-200 dark:border-[#2A2D3A] hover:border-[#FF6A3D]/50'
                      }`}
                    >
                      <Briefcase className="w-8 h-8 text-[#FF6A3D] mx-auto mb-3" />
                      <h3 className="text-gray-900 dark:text-[#F5F5F7] font-semibold mb-1">Provide Services</h3>
                      <p className="text-gray-500 dark:text-[#A1A1AA] text-sm">I offer home services</p>
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="w-full bg-[#FF6A3D] hover:bg-[#FF8A5D] text-white font-semibold py-3 px-4 rounded-lg transition-colors"
                >
                  Continue
                </button>
              </div>
            )}

            {/* Step 2: Basic Information */}
            {step === 2 && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-900 dark:text-[#F5F5F7] mb-2">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 dark:text-[#A1A1AA]" />
                      <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-[#0E0F12] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-[#F5F5F7] focus:outline-none focus:border-[#FF6A3D]" placeholder="John Doe" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-900 dark:text-[#F5F5F7] mb-2">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 dark:text-[#A1A1AA]" />
                      <input type="email" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-[#0E0F12] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-[#F5F5F7] focus:outline-none focus:border-[#FF6A3D]" placeholder="you@example.com" />
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-900 dark:text-[#F5F5F7] mb-2">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 dark:text-[#A1A1AA]" />
                      <input type={showPassword ? 'text' : 'password'} required value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} className="w-full pl-11 pr-12 py-3 bg-gray-50 dark:bg-[#0E0F12] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-[#F5F5F7] focus:outline-none focus:border-[#FF6A3D]" placeholder="••••••••" />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-[#A1A1AA]">{showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}</button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-900 dark:text-[#F5F5F7] mb-2">Confirm Password</label>
                    <input type="password" required value={formData.confirmPassword} onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })} className="w-full px-4 py-3 bg-gray-50 dark:bg-[#0E0F12] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-[#F5F5F7] focus:outline-none focus:border-[#FF6A3D]" placeholder="••••••••" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-900 dark:text-[#F5F5F7] mb-2">Phone (Optional)</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 dark:text-[#A1A1AA]" />
                      <input type="tel" value={formData.phoneNumber} onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })} className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-[#0E0F12] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-[#F5F5F7] focus:outline-none focus:border-[#FF6A3D]" placeholder="9876543210" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-900 dark:text-[#F5F5F7] mb-2">City (Optional)</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 dark:text-[#A1A1AA]" />
                      <input type="text" value={formData.city} onChange={(e) => setFormData({ ...formData, city: e.target.value })} className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-[#0E0F12] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-[#F5F5F7] focus:outline-none focus:border-[#FF6A3D]" placeholder="Mumbai" />
                    </div>
                  </div>
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setStep(1)} className="flex-1 bg-gray-100 dark:bg-[#2A2D3A] hover:bg-gray-200 dark:hover:bg-[#3A3D4A] text-gray-900 dark:text-[#F5F5F7] font-semibold py-3 px-4 rounded-lg transition-colors">Back</button>
                  <button type="button" onClick={handleStep2Continue} disabled={isLoading} className="flex-1 bg-[#FF6A3D] hover:bg-[#FF8A5D] text-white font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50">{isLoading ? <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />Creating...</> : <><UserPlus className="w-5 h-5" />{role === 'PROVIDER' ? 'Continue' : 'Create Account'}</>}</button>
                </div>
              </div>
            )}

            {/* Step 3: Provider Details */}
            {step === 3 && role === 'PROVIDER' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-900 dark:text-[#F5F5F7] mb-2">Bio</label>
                  <textarea value={formData.bio} onChange={(e) => setFormData({ ...formData, bio: e.target.value })} rows={3} className="w-full px-4 py-3 bg-gray-50 dark:bg-[#0E0F12] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-[#F5F5F7] focus:outline-none focus:border-[#FF6A3D] resize-none" placeholder="Tell us about your experience..." />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-900 dark:text-[#F5F5F7] mb-2">Expertise</label>
                  <div className="flex gap-2 mb-2">
                    <input type="text" id="expertise-input" className="flex-1 px-4 py-2 bg-gray-50 dark:bg-[#0E0F12] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-[#F5F5F7] focus:outline-none focus:border-[#FF6A3D]" placeholder="e.g., Home Cleaning" onKeyPress={(e) => { if (e.key === 'Enter') { e.preventDefault(); addExpertise((e.target as HTMLInputElement).value); (e.target as HTMLInputElement).value = ''; }}} />
                    <button type="button" onClick={() => { const input = document.getElementById('expertise-input') as HTMLInputElement; addExpertise(input.value); input.value = ''; }} className="px-4 py-2 bg-[#FF6A3D] hover:bg-[#FF8A5D] text-white rounded-lg transition-colors">Add</button>
                  </div>
                  <div className="flex flex-wrap gap-2">{formData.expertise.map((skill) => (<span key={skill} className="px-3 py-1 bg-[#FF6A3D]/20 text-[#FF6A3D] rounded-full text-sm flex items-center gap-2">{skill}<button type="button" onClick={() => removeExpertise(skill)} className="hover:text-gray-900 dark:text-white">×</button></span>))}</div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-900 dark:text-[#F5F5F7] mb-2">Service Areas</label>
                  <div className="flex gap-2 mb-2">
                    <input type="text" id="area-input" className="flex-1 px-4 py-2 bg-gray-50 dark:bg-[#0E0F12] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-[#F5F5F7] focus:outline-none focus:border-[#FF6A3D]" placeholder="e.g., South Delhi" onKeyPress={(e) => { if (e.key === 'Enter') { e.preventDefault(); addServiceArea((e.target as HTMLInputElement).value); (e.target as HTMLInputElement).value = ''; }}} />
                    <button type="button" onClick={() => { const input = document.getElementById('area-input') as HTMLInputElement; addServiceArea(input.value); input.value = ''; }} className="px-4 py-2 bg-[#FF6A3D] hover:bg-[#FF8A5D] text-white rounded-lg transition-colors">Add</button>
                  </div>
                  <div className="flex flex-wrap gap-2">{formData.serviceAreas.map((area) => (<span key={area} className="px-3 py-1 bg-[#2EE6A6]/20 text-[#2EE6A6] rounded-full text-sm flex items-center gap-2">{area}<button type="button" onClick={() => removeServiceArea(area)} className="hover:text-gray-900 dark:text-white">×</button></span>))}</div>
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setStep(2)} className="flex-1 bg-gray-100 dark:bg-[#2A2D3A] hover:bg-gray-200 dark:hover:bg-[#3A3D4A] text-gray-900 dark:text-[#F5F5F7] font-semibold py-3 px-4 rounded-lg transition-colors">Back</button>
                  <button type="button" onClick={handleStep3Submit} disabled={isLoading} className="flex-1 bg-[#FF6A3D] hover:bg-[#FF8A5D] text-white font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50">{isLoading ? <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />Creating...</> : <><UserPlus className="w-5 h-5" />Create Account</>}</button>
                </div>
              </div>
            )}
          </form>

          {/* Login Link */}
          <div className="mt-6 text-center">
            <p className="text-gray-500 dark:text-[#A1A1AA]">Already have an account? <Link to="/login" className="text-[#FF6A3D] hover:text-[#FF8A5D] font-semibold transition-colors">Sign In</Link></p>
          </div>
        </div>
      </div>
    </div>
  );
}
