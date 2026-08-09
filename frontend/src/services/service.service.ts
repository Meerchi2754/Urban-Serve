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

export interface Service {
  id: number;
  title: string;
  description: string;
  basePrice: number;
  pricingNote?: string;
  images: string[];
  tags: string[];
  isActive: boolean;
  isApproved: boolean;
  approvalStatus: string;
  categoryId: number;
  providerId: number;
  category: {
    id: number;
    name: string;
    slug: string;
  };
  provider: {
    id: number;
    skillLevel: string;
    confidenceScore: number;
    user: {
      name: string;
      email: string;
    };
  };
  createdAt: string;
  updatedAt: string;
}

/**
 * Get service by ID
 */
export const getServiceById = async (serviceId: number): Promise<Service> => {
  const response = await api.get(`/services/${serviceId}`);
  return response.data.data;
};

/**
 * Get all services with filters
 */
export const getAllServices = async (params?: {
  page?: number;
  limit?: number;
  categoryId?: number;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
}) => {
  const response = await api.get('/services', { params });
  return response.data.data;
};

/**
 * Create new service (Provider only)
 */
export const createService = async (serviceData: FormData) => {
  const response = await api.post('/services', serviceData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data.data;
};

/**
 * Update service (Provider only)
 */
export const updateService = async (serviceId: number, serviceData: FormData) => {
  const response = await api.put(`/services/${serviceId}`, serviceData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data.data;
};

/**
 * Delete service (Provider only)
 */
export const deleteService = async (serviceId: number) => {
  const response = await api.delete(`/services/${serviceId}`);
  return response.data;
};

/**
 * Get provider's services
 */
export const getProviderServices = async () => {
  const response = await api.get('/services/provider/my-services');
  return response.data.data;
};

/**
 * Get service reviews
 */
export const getServiceReviews = async (serviceId: number) => {
  const response = await api.get(`/services/${serviceId}/reviews`);
  return response.data;
};

export const serviceService = {
  getServiceById,
  getAllServices,
  createService,
  updateService,
  deleteService,
  getProviderServices,
  getServiceReviews,
};
