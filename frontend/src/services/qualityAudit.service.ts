import axios from 'axios';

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

export interface QualityAudit {
  id: number;
  bookingId: number;
  userId: number;
  cleanliness: number;
  timeliness: number;
  professionalism: number;
  completeness: number;
  overallRating: number;
  review?: string;
  photos: string[];
  issueReported: boolean;
  issueType?: string;
  issueDescription?: string;
  issuePhotos: string[];
  verdict: 'EXCELLENT' | 'GOOD' | 'ACCEPTABLE' | 'NEEDS_IMPROVEMENT';
  createdAt: string;
  updatedAt: string;
}

export interface ProviderAuditsResponse {
  audits: QualityAudit[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  stats: {
    averageRating: number;
    totalAudits: number;
    excellentCount: number;
    goodCount: number;
    acceptableCount: number;
    needsImprovementCount: number;
  };
}

/**
 * Submit quality audit with photos
 */
export const submitAudit = async (formData: FormData): Promise<QualityAudit> => {
  const response = await api.post('/audits', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data.data;
};

/**
 * Get audit by booking ID
 */
export const getAuditByBookingId = async (bookingId: number): Promise<QualityAudit> => {
  const response = await api.get(`/audits/booking/${bookingId}`);
  return response.data.data;
};

/**
 * Get provider audits with pagination
 */
export const getProviderAudits = async (
  providerId: number,
  page: number = 1,
  limit: number = 10
): Promise<ProviderAuditsResponse> => {
  const response = await api.get(`/audits/provider/${providerId}`, {
    params: { page, limit },
  });
  return response.data.data;
};

export const qualityAuditService = {
  submitAudit,
  getAuditByBookingId,
  getProviderAudits,
};
