import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export interface UserProfile {
  id: number;
  email: string;
  name: string;
  phoneNumber?: string;
  city?: string;
  profilePhoto?: string | null;
  role: string;
  isActive: boolean;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
  provider?: {
    id: number;
    profilePhoto?: string;
    bio?: string;
    skillLevel: string;
    confidenceScore: number;
  };
  loyaltyWallet?: {
    id: number;
    pointsBalance: number;
  };
}

export interface UpdateProfileData {
  name?: string;
  phoneNumber?: string;
  city?: string;
}

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}

class ProfileService {
  private getAuthHeader() {
    const token = localStorage.getItem('token');
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  }

  async getProfile(): Promise<UserProfile> {
    const response = await axios.get(`${API_URL}/user/profile`, this.getAuthHeader());
    return response.data.data;
  }

  async updateProfile(data: UpdateProfileData): Promise<UserProfile> {
    const response = await axios.patch(
      `${API_URL}/user/profile`,
      data,
      this.getAuthHeader()
    );
    return response.data.data;
  }

  async uploadProfilePhoto(photoUrl: string): Promise<{ photoUrl: string }> {
    const response = await axios.post(
      `${API_URL}/user/profile/photo`,
      { photoUrl },
      this.getAuthHeader()
    );
    return response.data.data;
  }

  async removeProfilePhoto(): Promise<void> {
    await axios.delete(`${API_URL}/user/profile/photo`, this.getAuthHeader());
  }

  async changePassword(data: ChangePasswordData): Promise<void> {
    await axios.post(`${API_URL}/user/change-password`, data, this.getAuthHeader());
  }

  async deactivateAccount(): Promise<void> {
    await axios.post(`${API_URL}/user/deactivate`, {}, this.getAuthHeader());
  }
}

export const profileService = new ProfileService();
