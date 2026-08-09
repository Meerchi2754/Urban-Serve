import axios from 'axios';
import { uploadToCloudinary } from '../utils/cloudinary.util';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Get provider profile
 */
export const getProfile = async () => {
  const response = await api.get('/provider/profile');
  return response.data.data;
};

/**
 * Update provider profile
 */
export const updateProfile = async (profileData: {
  name: string;
  phoneNumber: string;
  city: string;
  bio: string;
  expertise: string[];
  serviceAreas: string[];
  profilePhoto: string;
}) => {
  const response = await api.patch('/provider/profile', profileData);
  return response.data.data;
};

/**
 * Upload profile photo to Cloudinary and update profile
 */
export const uploadProfilePhoto = async (file: File) => {
  // Upload to Cloudinary with provider-profiles folder
  const photoUrl = await uploadToCloudinary(file, 'provider-profiles');
  
  // Update profile with new photo URL
  const response = await api.post('/user/profile/photo', { photoUrl });
  return photoUrl;
};

/**
 * Update bank account
 */
export const updateBankAccount = async (bankDetails: {
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  bankName: string;
}) => {
  const response = await api.put('/provider/earnings/bank-account', bankDetails);
  return response.data.data;
};

export const providerProfileService = {
  getProfile,
  updateProfile,
  uploadProfilePhoto,
  updateBankAccount,
};
