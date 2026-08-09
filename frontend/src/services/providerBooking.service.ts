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

/**
 * Get all provider bookings with filters
 */
export const getProviderBookings = async (params: {
  page?: number;
  limit?: number;
  status?: string;
}) => {
  const response = await api.get('/bookings/provider/all', { params });
  return response.data.data;
};

/**
 * Accept booking request
 */
export const acceptBooking = async (bookingId: number) => {
  const response = await api.post(`/bookings/${bookingId}/accept`);
  return response.data.data;
};

/**
 * Reject booking request
 */
export const rejectBooking = async (bookingId: number, reason: string) => {
  const response = await api.post(`/bookings/${bookingId}/reject`, { reason });
  return response.data.data;
};

/**
 * Start booking (change status to IN_PROGRESS)
 */
export const startBooking = async (bookingId: number) => {
  const response = await api.post(`/bookings/${bookingId}/start`);
  return response.data.data;
};

/**
 * Complete booking (change status to COMPLETED)
 */
export const completeBooking = async (bookingId: number) => {
  const response = await api.post(`/bookings/${bookingId}/complete`);
  return response.data.data;
};

/**
 * Cancel booking by provider
 */
export const cancelBookingByProvider = async (bookingId: number, reason: string) => {
  const response = await api.post(`/bookings/${bookingId}/provider-cancel`, { reason });
  return response.data.data;
};

/**
 * Get booking details
 */
export const getBookingById = async (bookingId: number) => {
  const response = await api.get(`/bookings/${bookingId}`);
  return response.data.data;
};

export const providerBookingService = {
  getProviderBookings,
  acceptBooking,
  rejectBooking,
  startBooking,
  completeBooking,
  cancelBookingByProvider,
  getBookingById,
};
