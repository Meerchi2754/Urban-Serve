import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Award,
  Camera,
  Save,
  Loader2,
  X,
  Plus,
  TrendingUp,
  Star,
  CreditCard,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { providerProfileService } from '../../services/providerProfile.service';
import { useAppDispatch } from '../../store/hooks';
import { getProfile as getAuthProfile } from '../../store/slices/authSlice';

interface ProviderProfile {
  id: number;
  name: string;
  email: string;
  phoneNumber: string;
  city: string;
  bio: string;
  profilePhoto: string;
  skillLevel: string;
  totalServices: number;
  commissionRate: number;
  confidenceScore: number;
  expertise: string[];
  serviceAreas: string[];
  bankAccountNumber: string;
  bankIfscCode: string;
  bankAccountHolderName: string;
  bankName: string;
}

const ProviderProfilePage: React.FC = () => {
  const dispatch = useAppDispatch();
  const [profile, setProfile] = useState<ProviderProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'bank'>('profile');
  
  // Form states
  const [name, setName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [city, setCity] = useState('');
  const [bio, setBio] = useState('');
  const [newExpertise, setNewExpertise] = useState('');
  const [expertise, setExpertise] = useState<string[]>([]);
  const [newServiceArea, setNewServiceArea] = useState('');
  const [serviceAreas, setServiceAreas] = useState<string[]>([]);
  const [profilePhoto, setProfilePhoto] = useState('');
  
  // Bank account states
  const [bankAccountHolderName, setBankAccountHolderName] = useState('');
  const [bankAccountNumber, setBankAccountNumber] = useState('');
  const [bankIfscCode, setBankIfscCode] = useState('');
  const [bankName, setBankName] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setIsLoading(true);
      const data = await providerProfileService.getProfile();
      setProfile(data);
      
      // Populate form fields
      setName(data.name || '');
      setPhoneNumber(data.phoneNumber || '');
      setCity(data.city || '');
      setBio(data.bio || '');
      setExpertise(data.expertise || []);
      setServiceAreas(data.serviceAreas || []);
      setProfilePhoto(data.profilePhoto || '');
      
      // Bank account fields
      setBankAccountHolderName(data.bankAccountHolderName || '');
      setBankAccountNumber(data.bankAccountNumber || '');
      setBankIfscCode(data.bankIfscCode || '');
      setBankName(data.bankName || '');
    } catch (error: any) {
      console.error('Failed to fetch profile:', error);
      toast.error('Failed to load profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddExpertise = () => {
    if (newExpertise.trim() && !expertise.includes(newExpertise.trim())) {
      setExpertise([...expertise, newExpertise.trim()]);
      setNewExpertise('');
    }
  };

  const handleRemoveExpertise = (item: string) => {
    setExpertise(expertise.filter((e) => e !== item));
  };

  const handleAddServiceArea = () => {
    if (newServiceArea.trim() && !serviceAreas.includes(newServiceArea.trim())) {
      setServiceAreas([...serviceAreas, newServiceArea.trim()]);
      setNewServiceArea('');
    }
  };

  const handleRemoveServiceArea = (area: string) => {
    setServiceAreas(serviceAreas.filter((a) => a !== area));
  };

  const handleProfilePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size should be less than 5MB');
      return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    try {
      const uploadedUrl = await providerProfileService.uploadProfilePhoto(file);
      setProfilePhoto(uploadedUrl);
      toast.success('Profile photo uploaded successfully!');
      // Sync with global auth state (Sidebar)
      dispatch(getAuthProfile());
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to upload photo');
    }
  };

  const handleSaveProfile = async () => {
    if (!name.trim()) {
      toast.error('Name is required');
      return;
    }

    try {
      setIsSaving(true);
      await providerProfileService.updateProfile({
        name,
        phoneNumber,
        city,
        bio,
        expertise,
        serviceAreas,
        profilePhoto,
      });
      toast.success('Profile updated successfully!');
      // Sync with global auth state (Sidebar)
      dispatch(getAuthProfile());
      fetchProfile();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveBankAccount = async () => {
    if (!bankAccountHolderName.trim() || !bankAccountNumber.trim() || !bankIfscCode.trim() || !bankName.trim()) {
      toast.error('All bank account fields are required');
      return;
    }

    // Validate IFSC code format
    const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
    if (!ifscRegex.test(bankIfscCode)) {
      toast.error('Invalid IFSC code format');
      return;
    }

    try {
      setIsSaving(true);
      await providerProfileService.updateBankAccount({
        accountHolderName: bankAccountHolderName,
        accountNumber: bankAccountNumber,
        ifscCode: bankIfscCode,
        bankName,
      });
      toast.success('Bank account updated successfully!');
      fetchProfile();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update bank account');
    } finally {
      setIsSaving(false);
    }
  };

  const getSkillLevelColor = (level: string) => {
    const colors: Record<string, string> = {
      BRONZE: 'text-orange-600',
      SILVER: 'text-gray-500 dark:text-gray-400',
      GOLD: 'text-yellow-500',
      PLATINUM: 'text-cyan-400',
      DIAMOND: 'text-blue-400',
    };
    return colors[level] || 'text-gray-500 dark:text-gray-400';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#0E0F12] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#FF6A3D] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0E0F12] py-8">
      <div className="max-w-5xl mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">My Profile</h1>
          <p className="text-gray-500 dark:text-gray-400">Manage your profile and account settings</p>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-4"
          >
            <div className="flex items-center gap-3">
              <Award className={`w-8 h-8 ${getSkillLevelColor(profile?.skillLevel || 'BRONZE')}`} />
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Skill Level</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white">{profile?.skillLevel}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-4"
          >
            <div className="flex items-center gap-3">
              <Briefcase className="w-8 h-8 text-blue-500" />
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Total Services</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white">{profile?.totalServices || 0}</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-4"
          >
            <div className="flex items-center gap-3">
              <Star className="w-8 h-8 text-yellow-500" />
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Confidence Score</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white">
                  {profile?.confidenceScore?.toFixed(1) || '0.0'}%
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-4"
          >
            <div className="flex items-center gap-3">
              <TrendingUp className="w-8 h-8 text-green-500" />
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Commission Rate</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white">{profile?.commissionRate || 15}%</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-1 mb-6 inline-flex"
        >
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'profile'
                ? 'bg-[#FF6A3D] text-white'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            Profile Information
          </button>
          <button
            onClick={() => setActiveTab('bank')}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              activeTab === 'bank'
                ? 'bg-[#FF6A3D] text-white'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            Bank Account
          </button>
        </motion.div>

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6"
          >
            {/* Profile Photo */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Profile Photo
              </label>
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="w-24 h-24 rounded-full bg-gray-100 dark:bg-[#1E2029] border-2 border-gray-200 dark:border-[#2A2D3A] overflow-hidden">
                    {profilePhoto ? (
                      <img
                        src={profilePhoto}
                        alt="Profile"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <User className="w-12 h-12 text-gray-600" />
                      </div>
                    )}
                  </div>
                  <label className="absolute bottom-0 right-0 w-8 h-8 bg-[#FF6A3D] rounded-full flex items-center justify-center cursor-pointer hover:bg-[#FF6A3D]/90 transition-colors">
                    <Camera className="w-4 h-4 text-gray-900 dark:text-white" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleProfilePhotoUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Upload a professional photo (max 5MB)
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    JPG, PNG or GIF format
                  </p>
                </div>
              </div>
            </div>

            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Full Name *
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 dark:text-gray-400" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full pl-10 pr-4 py-3 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 dark:text-gray-400" />
                  <input
                    type="email"
                    value={profile?.email || ''}
                    disabled
                    className="w-full pl-10 pr-4 py-3 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-500 cursor-not-allowed"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 dark:text-gray-400" />
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="Enter phone number"
                    className="w-full pl-10 pr-4 py-3 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  City
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 dark:text-gray-400" />
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Enter your city"
                    className="w-full pl-10 pr-4 py-3 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Bio */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Bio
              </label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell us about yourself and your experience..."
                rows={4}
                className="w-full px-4 py-3 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors resize-none"
              />
            </div>

            {/* Expertise */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Expertise
              </label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={newExpertise}
                  onChange={(e) => setNewExpertise(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAddExpertise()}
                  placeholder="Add a skill (e.g., Plumbing, Electrical)"
                  className="flex-1 px-4 py-2 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors"
                />
                <button
                  onClick={handleAddExpertise}
                  className="px-4 py-2 bg-[#FF6A3D] hover:bg-[#FF6A3D]/90 text-white rounded-lg transition-colors"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {expertise.map((item, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-2 px-3 py-1 bg-[#FF6A3D]/10 border border-[#FF6A3D]/30 text-[#FF6A3D] rounded-full text-sm"
                  >
                    {item}
                    <button
                      onClick={() => handleRemoveExpertise(item)}
                      className="hover:text-red-500 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Service Areas */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Service Areas
              </label>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={newServiceArea}
                  onChange={(e) => setNewServiceArea(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAddServiceArea()}
                  placeholder="Add a location (e.g., Mumbai, Pune)"
                  className="flex-1 px-4 py-2 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors"
                />
                <button
                  onClick={handleAddServiceArea}
                  className="px-4 py-2 bg-[#FF6A3D] hover:bg-[#FF6A3D]/90 text-white rounded-lg transition-colors"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {serviceAreas.map((area, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-2 px-3 py-1 bg-[#2EE6A6]/10 border border-[#2EE6A6]/30 text-[#2EE6A6] rounded-full text-sm"
                  >
                    {area}
                    <button
                      onClick={() => handleRemoveServiceArea(area)}
                      className="hover:text-red-500 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Save Button */}
            <button
              onClick={handleSaveProfile}
              disabled={isSaving}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-[#FF6A3D] hover:bg-[#FF6A3D]/90 text-white font-semibold rounded-lg transition-colors disabled:opacity-50"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  Save Profile
                </>
              )}
            </button>
          </motion.div>
        )}

        {/* Bank Account Tab */}
        {activeTab === 'bank' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <CreditCard className="w-6 h-6 text-[#FF6A3D]" />
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Bank Account Details</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Required for withdrawal processing
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Account Holder Name *
                </label>
                <input
                  type="text"
                  value={bankAccountHolderName}
                  onChange={(e) => setBankAccountHolderName(e.target.value)}
                  placeholder="Enter account holder name"
                  className="w-full px-4 py-3 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Account Number *
                </label>
                <input
                  type="text"
                  value={bankAccountNumber}
                  onChange={(e) => setBankAccountNumber(e.target.value)}
                  placeholder="Enter account number"
                  className="w-full px-4 py-3 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  IFSC Code *
                </label>
                <input
                  type="text"
                  value={bankIfscCode}
                  onChange={(e) => setBankIfscCode(e.target.value.toUpperCase())}
                  placeholder="e.g., SBIN0001234"
                  className="w-full px-4 py-3 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors"
                />
                <p className="text-xs text-gray-500 mt-1">
                  11-character code (e.g., SBIN0001234)
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Bank Name *
                </label>
                <input
                  type="text"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  placeholder="Enter bank name"
                  className="w-full px-4 py-3 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors"
                />
              </div>
            </div>

            {/* Save Button */}
            <button
              onClick={handleSaveBankAccount}
              disabled={isSaving}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-[#FF6A3D] hover:bg-[#FF6A3D]/90 text-white font-semibold rounded-lg transition-colors disabled:opacity-50"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  Save Bank Account
                </>
              )}
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ProviderProfilePage;
