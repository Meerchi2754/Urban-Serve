import api from '../config/api';

export const bookingApi = {
  // Accept a booking request
  acceptBooking: async (bookingId: number) => {
    const { data } = await api.post(`/bookings/${bookingId}/accept`);
    return data.data;
  },

  // Reject a booking request with reason
  rejectBooking: async (bookingId: number, reason: string) => {
    const { data } = await api.post(`/bookings/${bookingId}/reject`, { reason });
    return data.data;
  },

  // Fetch upcoming bookings
  fetchUpcomingBookings: async () => {
    const { data } = await api.get('/bookings/upcoming');
    return data.data;
  },

  // Fetch recent bookings
  fetchRecentBookings: async () => {
    const { data } = await api.get('/bookings/recent');
    return data.data;
  },
};

export default bookingApi;
