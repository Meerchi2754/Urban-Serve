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

export interface CalendarEvent {
  id: number;
  title: string;
  start: string;
  time: string;
  status: 'PENDING' | 'ACCEPTED' | 'IN_PROGRESS' | 'COMPLETED';
  consumer: string;
  consumerPhone: string;
  location: string;
  amount: number;
  category: string;
}

export interface ScheduleStats {
  total: number;
  pending: number;
  accepted: number;
  inProgress: number;
  completed: number;
  totalRevenue: number;
}

export interface ScheduleResponse {
  events: CalendarEvent[];
  stats: ScheduleStats;
  month: number;
  year: number;
}

class ProviderScheduleService {
  /**
   * Get provider schedule calendar data
   */
  async getSchedule(month?: number, year?: number): Promise<ScheduleResponse> {
    const params: any = {};
    if (month) params.month = month;
    if (year) params.year = year;

    const response = await api.get('/bookings/provider/schedule', { params });
    return response.data.data;
  }

  /**
   * Mark booking as complete
   */
  async completeBooking(bookingId: number): Promise<any> {
    const response = await api.post(`/bookings/${bookingId}/complete`);
    return response.data.data;
  }
}

export const providerScheduleService = new ProviderScheduleService();
