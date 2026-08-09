import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Calendar,
  Clock,
  User,
  Mail,
  Phone,
  MapPin,
  CheckCircle,
  XCircle,
  Loader2,
  Eye,
  Play,
  Check,
  Filter,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { providerBookingService } from '../../services/providerBooking.service';
import { useNavigate } from 'react-router-dom';

interface Booking {
  id: number;
  status: string;
  scheduledDate: string;
  scheduledTime: string;
  totalAmount: number;
  smartBriefData: any;
  paymentStatus: string;
  createdAt: string;
  service: {
    id: number;
    title: string;
    basePrice: number;
    images: string[];
    category: {
      name: string;
    };
  };
  consumer: {
    id: number;
    name: string;
    email: string;
    phoneNumber: string;
    city: string;
  };
  qualityAudit?: {
    id: number;
    overallRating: number;
    verdict: string;
    review: string;
  };
}

const ProviderBookingsPage: React.FC = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('all');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [cancelReason, setCancelReason] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    fetchBookings();
  }, [page, statusFilter]);

  const fetchBookings = async () => {
    try {
      setIsLoading(true);
      const data = await providerBookingService.getProviderBookings({
        page,
        limit: 10,
        status: statusFilter,
      });
      setBookings(data.bookings);
      setTotalPages(data.pagination.totalPages);
    } catch (error: any) {
      console.error('Failed to fetch bookings:', error);
      toast.error('Failed to load bookings');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAccept = async (bookingId: number) => {
    try {
      setIsProcessing(true);
      await providerBookingService.acceptBooking(bookingId);
      toast.success('Booking accepted successfully!');
      fetchBookings();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to accept booking');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!selectedBooking || !rejectReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }

    try {
      setIsProcessing(true);
      await providerBookingService.rejectBooking(selectedBooking.id, rejectReason);
      toast.success('Booking rejected');
      setShowRejectModal(false);
      setSelectedBooking(null);
      setRejectReason('');
      fetchBookings();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to reject booking');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleStart = async (bookingId: number) => {
    try {
      setIsProcessing(true);
      await providerBookingService.startBooking(bookingId);
      toast.success('Booking started!');
      fetchBookings();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to start booking');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleComplete = async (bookingId: number) => {
    try {
      setIsProcessing(true);
      await providerBookingService.completeBooking(bookingId);
      toast.success('Booking completed!');
      fetchBookings();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to complete booking');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCancel = async () => {
    if (!selectedBooking || !cancelReason.trim()) {
      toast.error('Please provide a cancellation reason');
      return;
    }

    try {
      setIsProcessing(true);
      await providerBookingService.cancelBookingByProvider(selectedBooking.id, cancelReason);
      toast.success('Booking cancelled successfully');
      setShowCancelModal(false);
      setSelectedBooking(null);
      setCancelReason('');
      fetchBookings();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to cancel booking');
    } finally {
      setIsProcessing(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      PENDING: 'bg-yellow-500/10 border-yellow-500/30 text-yellow-500',
      ACCEPTED: 'bg-blue-500/10 border-blue-500/30 text-blue-500',
      IN_PROGRESS: 'bg-purple-500/10 border-purple-500/30 text-purple-500',
      COMPLETED: 'bg-green-500/10 border-green-500/30 text-green-500',
      CANCELLED: 'bg-red-500/10 border-red-500/30 text-red-500',
      REJECTED: 'bg-red-500/10 border-red-500/30 text-red-500',
    };
    return colors[status] || 'bg-gray-500/10 border-gray-500/30 text-gray-500';
  };

  if (isLoading && bookings.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#0E0F12] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#FF6A3D] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0E0F12] py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">My Bookings</h1>
          <p className="text-gray-500 dark:text-gray-400">Manage your service bookings</p>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-4 mb-6"
        >
          <div className="flex items-center gap-4">
            <Filter className="w-5 h-5 text-gray-500 dark:text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-black dark:text-white focus:outline-none focus:border-[#FF6A3D] transition-colors"
            >
              <option value="all">All Bookings</option>
              <option value="pending">Pending</option>
              <option value="accepted">Accepted</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled/Rejected</option>
            </select>
          </div>
        </motion.div>

        {/* Bookings List */}
        <div className="space-y-4">
          {bookings.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-12 text-center"
            >
              <Calendar className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No bookings found</h3>
              <p className="text-gray-500 dark:text-gray-400">
                {statusFilter === 'all'
                  ? 'You have no bookings yet'
                  : `No ${statusFilter} bookings`}
              </p>
            </motion.div>
          ) : (
            bookings.map((booking, index) => (
              <motion.div
                key={booking.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + index * 0.05 }}
                className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6 hover:border-[#FF6A3D]/30 transition-colors"
              >
                <div className="flex flex-col lg:flex-row gap-6">
                  {/* Service Image */}
                  <div className="w-full lg:w-48 h-32 rounded-lg overflow-hidden bg-gray-100 dark:bg-[#1E2029] flex-shrink-0">
                    {booking.service.images[0] ? (
                      <img
                        src={booking.service.images[0]}
                        alt={booking.service.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-600">
                        No Image
                      </div>
                    )}
                  </div>

                  {/* Booking Info */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-1">
                          {booking.service.title}
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {booking.service.category.name}
                        </p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(booking.status)}`}
                      >
                        {booking.status.replace('_', ' ')}
                      </span>
                    </div>

                    {/* Customer Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                      <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                        <User className="w-4 h-4 text-[#FF6A3D]" />
                        {booking.consumer.name}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                        <Mail className="w-4 h-4 text-[#FF6A3D]" />
                        {booking.consumer.email}
                      </div>
                      {booking.consumer.phoneNumber && (
                        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                          <Phone className="w-4 h-4 text-[#FF6A3D]" />
                          {booking.consumer.phoneNumber}
                        </div>
                      )}
                      {booking.consumer.city && (
                        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                          <MapPin className="w-4 h-4 text-[#FF6A3D]" />
                          {booking.consumer.city}
                        </div>
                      )}
                    </div>

                    {/* Schedule Info */}
                    <div className="flex items-center gap-4 mb-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                        <Calendar className="w-4 h-4 text-[#2EE6A6]" />
                        {new Date(booking.scheduledDate).toLocaleDateString('en-US', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                        <Clock className="w-4 h-4 text-[#2EE6A6]" />
                        {booking.scheduledTime}
                      </div>
                      <div className="text-lg font-bold text-[#FF6A3D]">
                        ₹{booking.totalAmount.toLocaleString('en-IN')}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => navigate(`/provider/bookings/${booking.id}`)}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-[#1E2029] hover:bg-gray-200 dark:hover:bg-[#252834] text-gray-900 dark:text-white rounded-lg transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                        View Details
                      </button>

                      {booking.status === 'PENDING' && (
                        <>
                          <button
                            onClick={() => handleAccept(booking.id)}
                            disabled={isProcessing}
                            className="flex items-center gap-2 px-4 py-2 bg-green-500/10 hover:bg-green-500/20 text-green-500 rounded-lg transition-colors disabled:opacity-50"
                          >
                            <CheckCircle className="w-4 h-4" />
                            Accept
                          </button>
                          <button
                            onClick={() => {
                              setSelectedBooking(booking);
                              setShowRejectModal(true);
                            }}
                            disabled={isProcessing}
                            className="flex items-center gap-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg transition-colors disabled:opacity-50"
                          >
                            <XCircle className="w-4 h-4" />
                            Reject
                          </button>
                        </>
                      )}

                      {booking.status === 'ACCEPTED' && (
                        <>
                          <button
                            onClick={() => handleStart(booking.id)}
                            disabled={isProcessing}
                            className="flex items-center gap-2 px-4 py-2 bg-purple-500/10 hover:bg-purple-500/20 text-purple-500 rounded-lg transition-colors disabled:opacity-50"
                          >
                            <Play className="w-4 h-4" />
                            Start Service
                          </button>
                          <button
                            onClick={() => {
                              setSelectedBooking(booking);
                              setShowCancelModal(true);
                            }}
                            disabled={isProcessing}
                            className="flex items-center gap-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg transition-colors disabled:opacity-50"
                          >
                            <XCircle className="w-4 h-4" />
                            Cancel Booking
                          </button>
                        </>
                      )}

                      {booking.status === 'IN_PROGRESS' && (
                        <button
                          onClick={() => handleComplete(booking.id)}
                          disabled={isProcessing}
                          className="flex items-center gap-2 px-4 py-2 bg-[#2EE6A6]/10 hover:bg-[#2EE6A6]/20 text-[#2EE6A6] rounded-lg transition-colors disabled:opacity-50"
                        >
                          <Check className="w-4 h-4" />
                          Mark Complete
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-6 flex items-center justify-center gap-2"
          >
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="px-4 py-2 bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white hover:border-[#FF6A3D] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <span className="px-4 py-2 text-gray-900 dark:text-white">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
              className="px-4 py-2 bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white hover:border-[#FF6A3D] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </motion.div>
        )}
      </div>

      {/* Reject Modal */}
      {showRejectModal && selectedBooking && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl max-w-md w-full p-6"
          >
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Reject Booking</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              Please provide a reason for rejecting this booking:
            </p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Enter rejection reason..."
              className="w-full px-4 py-3 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors resize-none"
              rows={4}
            />
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowRejectModal(false);
                  setSelectedBooking(null);
                  setRejectReason('');
                }}
                disabled={isProcessing}
                className="flex-1 px-4 py-3 bg-gray-100 dark:bg-[#1E2029] hover:bg-gray-200 dark:hover:bg-[#252834] text-gray-900 dark:text-white font-semibold rounded-lg transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                disabled={isProcessing || !rejectReason.trim()}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg transition-colors disabled:opacity-50"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Rejecting...
                  </>
                ) : (
                  'Reject Booking'
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Cancel Modal */}
      {showCancelModal && selectedBooking && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl max-w-md w-full p-6"
          >
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Cancel Booking</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              Please provide a reason for cancelling this booking:
            </p>
            <textarea
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Enter cancellation reason..."
              className="w-full px-4 py-3 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors resize-none"
              rows={4}
            />
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowCancelModal(false);
                  setSelectedBooking(null);
                  setCancelReason('');
                }}
                disabled={isProcessing}
                className="flex-1 px-4 py-3 bg-gray-100 dark:bg-[#1E2029] hover:bg-gray-200 dark:hover:bg-[#252834] text-gray-900 dark:text-white font-semibold rounded-lg transition-colors disabled:opacity-50"
              >
                Keep Booking
              </button>
              <button
                onClick={handleCancel}
                disabled={isProcessing || !cancelReason.trim()}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg transition-colors disabled:opacity-50"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Cancelling...
                  </>
                ) : (
                  'Cancel Booking'
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default ProviderBookingsPage;
