import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  User, Mail, Phone, MapPin, Lock, Camera, 
  Save, AlertTriangle, Loader2, CheckCircle2, XCircle 
} from 'lucide-react';
import { profileService } from '../services/profile.service';
import type { UserProfile, UpdateProfileData, ChangePasswordData } from '../services/profile.service';
import { uploadToCloudinary } from '../utils/cloudinary.util';
import { useDispatch } from 'react-redux';
import { getProfile as getAuthProfile } from '../store/slices/authSlice';
import type { AppDispatch } from '../store/store';

const ConsumerProfilePage: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [removingPhoto, setRemovingPhoto] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const dispatch = useDispatch<AppDispatch>();
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    phoneNumber: '',
    city: '',
  });

  const [passwordData, setPasswordData] = useState<ChangePasswordData>({
    currentPassword: '',
    newPassword: '',
  });
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const data = await profileService.getProfile();
      setProfile(data);
      setFormData({
        name: data.name || '',
        phoneNumber: data.phoneNumber || '',
        city: data.city || '',
      });
    } catch (error: any) {
      showMessage('error', error.response?.data?.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      showMessage('error', 'Please select an image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      showMessage('error', 'Image size should be less than 5MB');
      return;
    }

    try {
      setUploadingPhoto(true);
      
      // Upload to Cloudinary with user-profiles folder
      const photoUrl = await uploadToCloudinary(file, 'user-profiles');
      
      // Update profile photo
      await profileService.uploadProfilePhoto(photoUrl);
      await fetchProfile();
      dispatch(getAuthProfile());
      showMessage('success', 'Profile photo updated successfully');
    } catch (error: any) {
      console.error('Photo upload error:', error);
      showMessage('error', error.message || 'Failed to upload photo');
    } finally {
      setUploadingPhoto(false);
      // Reset file input
      e.target.value = '';
    }
  };

  const handleRemovePhoto = async () => {
    if (!window.confirm('Are you sure you want to remove your profile photo?')) return;
    try {
      setRemovingPhoto(true);
      await profileService.removeProfilePhoto();
      await fetchProfile();
      dispatch(getAuthProfile());
      showMessage('success', 'Profile photo removed successfully');
    } catch (error: any) {
      console.error('Photo remove error:', error);
      showMessage('error', error.message || 'Failed to remove photo');
    } finally {
      setRemovingPhoto(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setSaving(true);
      const updateData: UpdateProfileData = {};
      
      if (formData.name !== profile?.name) updateData.name = formData.name;
      if (formData.phoneNumber !== profile?.phoneNumber) updateData.phoneNumber = formData.phoneNumber;
      if (formData.city !== profile?.city) updateData.city = formData.city;

      if (Object.keys(updateData).length === 0) {
        showMessage('error', 'No changes to save');
        return;
      }

      await profileService.updateProfile(updateData);
      await fetchProfile();
      showMessage('success', 'Profile updated successfully');
    } catch (error: any) {
      showMessage('error', error.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (passwordData.newPassword !== confirmPassword) {
      showMessage('error', 'New passwords do not match');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      showMessage('error', 'Password must be at least 6 characters');
      return;
    }

    try {
      setChangingPassword(true);
      await profileService.changePassword(passwordData);
      setPasswordData({ currentPassword: '', newPassword: '' });
      setConfirmPassword('');
      showMessage('success', 'Password changed successfully');
    } catch (error: any) {
      showMessage('error', error.response?.data?.message || 'Failed to change password');
    } finally {
      setChangingPassword(false);
    }
  };

  const handleDeactivate = async () => {
    if (!window.confirm('Are you sure you want to deactivate your account? This action cannot be undone.')) {
      return;
    }

    try {
      await profileService.deactivateAccount();
      showMessage('success', 'Account deactivated successfully');
      setTimeout(() => {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }, 2000);
    } catch (error: any) {
      showMessage('error', error.response?.data?.message || 'Failed to deactivate account');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#0A0D14] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#FF6A3D] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0A0D14] py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">My Profile</h1>
          <p className="text-gray-500 dark:text-gray-400">Manage your account settings and preferences</p>
        </motion.div>

        {/* Message Alert */}
        {message && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mb-6 p-4 rounded-lg flex items-center gap-3 ${
              message.type === 'success'
                ? 'bg-green-500/10 border border-green-500/20 text-green-400'
                : 'bg-red-500/10 border border-red-500/20 text-red-400'
            }`}
          >
            {message.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5" />
            ) : (
              <XCircle className="w-5 h-5" />
            )}
            <span>{message.text}</span>
          </motion.div>
        )}

        {/* Profile Photo Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6 mb-6"
        >
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Profile Photo</h2>
          <div className="flex items-center gap-6">
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-gray-100 dark:bg-[#1E2029] border-2 border-gray-200 dark:border-[#2A2D3A] flex items-center justify-center overflow-hidden">
                {profile?.profilePhoto || profile?.provider?.profilePhoto ? (
                  <img
                    src={profile?.profilePhoto || profile?.provider?.profilePhoto}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-12 h-12 text-gray-500" />
                )}
              </div>
              {uploadingPhoto && (
                <div className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center">
                  <Loader2 className="w-6 h-6 text-gray-900 dark:text-white animate-spin" />
                </div>
              )}
            </div>
            <div>
              <label className={`inline-flex items-center gap-2 px-4 py-2 ${uploadingPhoto ? 'bg-gray-600 cursor-not-allowed' : 'bg-[#FF6A3D] hover:bg-[#FF7A4D] cursor-pointer'} text-white font-semibold rounded-lg transition-colors`}>
                {uploadingPhoto ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Camera className="w-5 h-5" />
                    Upload Photo
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                  disabled={uploadingPhoto || removingPhoto}
                />
              </label>
              {(profile?.profilePhoto || profile?.provider?.profilePhoto) && (
                <button
                  onClick={handleRemovePhoto}
                  disabled={uploadingPhoto || removingPhoto}
                  className="ml-3 inline-flex items-center gap-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 font-semibold rounded-lg transition-colors border border-red-500/20"
                >
                  {removingPhoto ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                    </>
                  ) : (
                    'Remove'
                  )}
                </button>
              )}
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                JPG, PNG or GIF. Max size 5MB
              </p>
            </div>
          </div>
        </motion.div>

        {/* Personal Information */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6 mb-6"
        >
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Personal Information</h2>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Full Name *
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="w-full pl-10 pr-4 py-3 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors"
                  placeholder="Enter your full name"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type="email"
                  value={profile?.email || ''}
                  disabled
                  className="w-full pl-10 pr-4 py-3 bg-gray-100 dark:bg-[#0A0D14] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-500 cursor-not-allowed"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type="tel"
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-4 py-3 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors"
                  placeholder="Enter your phone number"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                City
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  className="w-full pl-10 pr-4 py-3 bg-white dark:bg-[#1E2029] border border-gray-300 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-[#FF6A3D] transition-colors"
                  placeholder="Enter your city"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#FF6A3D] hover:bg-[#FF7A4D] text-white font-semibold rounded-lg transition-colors disabled:opacity-50"
            >
              {saving ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  Save Changes
                </>
              )}
            </button>
          </form>
        </motion.div>

        {/* Change Password */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6 mb-6"
        >
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Change Password</h2>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Current Password *
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type="password"
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                  required
                  className="w-full pl-10 pr-4 py-3 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors"
                  placeholder="Enter current password"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                New Password *
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type="password"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                  required
                  minLength={6}
                  className="w-full pl-10 pr-4 py-3 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors"
                  placeholder="Enter new password"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Confirm New Password *
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={6}
                  className="w-full pl-10 pr-4 py-3 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors"
                  placeholder="Confirm new password"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={changingPassword}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#FF6A3D] hover:bg-[#FF7A4D] text-white font-semibold rounded-lg transition-colors disabled:opacity-50"
            >
              {changingPassword ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Changing Password...
                </>
              ) : (
                <>
                  <Lock className="w-5 h-5" />
                  Change Password
                </>
              )}
            </button>
          </form>
        </motion.div>

        {/* Danger Zone */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white dark:bg-[#151821] border border-red-500/20 rounded-xl p-6"
        >
          <div className="flex items-start gap-3 mb-4">
            <AlertTriangle className="w-6 h-6 text-red-400 flex-shrink-0 mt-1" />
            <div>
              <h2 className="text-xl font-bold text-red-400 mb-2">Danger Zone</h2>
              <p className="text-gray-500 dark:text-gray-400 mb-4">
                Once you deactivate your account, there is no going back. Please be certain.
              </p>
              <button
                onClick={handleDeactivate}
                className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 font-semibold rounded-lg transition-colors"
              >
                Deactivate Account
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ConsumerProfilePage;
