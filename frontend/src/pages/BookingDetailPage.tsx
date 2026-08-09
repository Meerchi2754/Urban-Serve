import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Calendar,
  Clock,
  User,
  Phone,
  Mail,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  RotateCcw,
  Star,
  CreditCard,
  Play,
  Check,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { bookingService, type Booking } from '../services/booking.service';
import { providerBookingService } from '../services/providerBooking.service';

const BookingDetailPage: React.FC = () => {
  const { bookingId } = useParams<{ bookingId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Determine if this is provider view based on URL path
  const isProviderView = location.pathname.includes('/provider/');
  
  const [booking, setBooking] = useState<Booking | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showProviderCancelModal, setShowProviderCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [providerCancelReason, setProviderCancelReason] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);
  const [isAccepting, setIsAccepting] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);

  useEffect(() => {
    fetchBookingDetails();
  }, [bookingId]);

  const fetchBookingDetails = async () => {
    try {
      setIsLoading(true);
      const data = await bookingService.getBookingById(Number(bookingId));
      setBooking(data);
    } catch (error: any) {
      console.error('Failed to fetch booking:', error);
      toast.error('Failed to load booking details');
      navigate('/consumer/bookings');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelBooking = async () => {
    if (!cancelReason.trim()) {
      toast.error('Please provide a cancellation reason');
      return;
    }

    try {
      setIsCancelling(true);
      await bookingService.cancelBooking(Number(bookingId), cancelReason);
      toast.success('Booking cancelled successfully');
      setShowCancelModal(false);
      fetchBookingDetails();
    } catch (error: any) {
      console.error('Failed to cancel booking:', error);
      toast.error(error.response?.data?.message || 'Failed to cancel booking');
    } finally {
      setIsCancelling(false);
    }
  };

  const handleAcceptBooking = async () => {
    try {
      setIsAccepting(true);
      await providerBookingService.acceptBooking(Number(bookingId));
      toast.success('Booking accepted successfully');
      fetchBookingDetails();
    } catch (error: any) {
      console.error('Failed to accept booking:', error);
      toast.error(error.response?.data?.message || 'Failed to accept booking');
    } finally {
      setIsAccepting(false);
    }
  };

  const handleRejectBooking = async () => {
    if (!rejectReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }

    try {
      setIsRejecting(true);
      await providerBookingService.rejectBooking(Number(bookingId), rejectReason);
      toast.success('Booking rejected');
      setShowRejectModal(false);
      fetchBookingDetails();
    } catch (error: any) {
      console.error('Failed to reject booking:', error);
      toast.error(error.response?.data?.message || 'Failed to reject booking');
    } finally {
      setIsRejecting(false);
    }
  };

  const handleStartService = async () => {
    try {
      setIsStarting(true);
      await providerBookingService.startBooking(Number(bookingId));
      toast.success('Service started successfully');
      fetchBookingDetails();
    } catch (error: any) {
      console.error('Failed to start service:', error);
      toast.error(error.response?.data?.message || 'Failed to start service');
    } finally {
      setIsStarting(false);
    }
  };

  const handleCompleteService = async () => {
    try {
      setIsCompleting(true);
      await providerBookingService.completeBooking(Number(bookingId));
      toast.success('Service completed successfully');
      fetchBookingDetails();
    } catch (error: any) {
      console.error('Failed to complete service:', error);
      toast.error(error.response?.data?.message || 'Failed to complete service');
    } finally {
      setIsCompleting(false);
    }
  };

  const handleProviderCancelBooking = async () => {
    if (!providerCancelReason.trim()) {
      toast.error('Please provide a cancellation reason');
      return;
    }

    try {
      setIsCancelling(true);
      await providerBookingService.cancelBookingByProvider(Number(bookingId), providerCancelReason);
      toast.success('Booking cancelled successfully');
      setShowProviderCancelModal(false);
      fetchBookingDetails();
    } catch (error: any) {
      console.error('Failed to cancel booking:', error);
      toast.error(error.response?.data?.message || 'Failed to cancel booking');
    } finally {
      setIsCancelling(false);
    }
  };

  const handlePayNow = async () => {
    if (!booking) return;
    setIsProcessingPayment(true);
    navigate(`/consumer/booking/${booking.id}/confirm`);
    setIsProcessingPayment(false);
  };

  const getStatusInfo = (status: string) => {
    const statusMap: Record<string, { color: string; icon: any; label: string; description: string }> = {
      PENDING: {
        color: 'text-yellow-500',
        icon: Clock,
        label: 'Pending',
        description: 'Waiting for provider to accept',
      },
      ACCEPTED: {
        color: 'text-blue-500',
        icon: CheckCircle,
        label: 'Accepted',
        description: 'Provider has accepted your booking',
      },
      APPROVED: {
        color: 'text-gray-500',
        icon: CheckCircle,
        label: 'Approved',
        description: 'Provider has approved your booking',
      },
      IN_PROGRESS: {
        color: 'text-purple-500',
        icon: AlertCircle,
        label: 'In Progress',
        description: 'Service is currently being performed',
      },
      COMPLETED: {
        color: 'text-green-500',
        icon: CheckCircle,
        label: 'Completed',
        description: 'Service has been completed',
      },
      CANCELLED: {
        color: 'text-red-500',
        icon: XCircle,
        label: 'Cancelled',
        description: 'Booking was cancelled',
      },
      REJECTED: {
        color: 'text-red-500',
        icon: XCircle,
        label: 'Rejected',
        description: 'Provider rejected this booking',
      },
    };

    return statusMap[status] || statusMap.PENDING;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#0E0F12] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#FF6A3D] animate-spin" />
      </div>
    );
  }

  if (!booking) {
    return null;
  }

  const statusInfo = getStatusInfo(booking.status);
  const StatusIcon = statusInfo.icon;
  const smartBrief = booking.smartBriefData;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0E0F12] py-8">
      <div className="max-w-5xl mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <button
            onClick={() => navigate(isProviderView ? '/provider/bookings' : '/consumer/bookings')}
            className="flex items-center gap-2 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:text-white mb-4 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Bookings
          </button>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Booking Details</h1>
              <p className="text-gray-500 dark:text-gray-400">Booking ID: #{booking.id}</p>
            </div>
            <div className={`flex items-center gap-2 ${statusInfo.color}`}>
              <StatusIcon className="w-6 h-6" />
              <span className="text-lg font-semibold">{statusInfo.label}</span>
            </div>
          </div>
        </motion.div>

        {/* Status Timeline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6 mb-6"
        >
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">{statusInfo.description}</p>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Clock className="w-4 h-4" />
            <span>
              Created {new Date(booking.createdAt).toLocaleString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Service Details */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6"
            >
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Service Details</h2>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Service</p>
                  <p className="text-base font-semibold text-gray-900 dark:text-white">
                    {booking.service?.title || 'Service'}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Scheduled Date</p>
                    <div className="flex items-center gap-2 text-gray-900 dark:text-white">
                      <Calendar className="w-4 h-4 text-[#FF6A3D]" />
                      <span>
                        {new Date(booking.scheduledDate).toLocaleDateString('en-US', {
                          weekday: 'long',
                          month: 'long',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Time Slot</p>
                    <div className="flex items-center gap-2 text-gray-900 dark:text-white">
                      <Clock className="w-4 h-4 text-[#FF6A3D]" />
                      <span>{booking.scheduledTime}</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Smart Brief Summary */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6"
            >
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Service Requirements</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Space Size</p>
                  <p className="text-base font-semibold text-gray-900 dark:text-white capitalize">
                    {smartBrief?.spaceSize?.replace('-', ' ') || 'Not specified'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Desired Outcome</p>
                  <p className="text-base font-semibold text-gray-900 dark:text-white capitalize">
                    {smartBrief?.desiredOutcome?.replace('-', ' ') || 'Not specified'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Service History</p>
                  <p className="text-base font-semibold text-gray-900 dark:text-white capitalize">
                    {smartBrief?.serviceHistory?.replace('-', ' ') || 'Not specified'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Special Requirements</p>
                  <p className="text-base font-semibold text-gray-900 dark:text-white">
                    {smartBrief?.requirements?.length > 0
                      ? `${smartBrief.requirements.length} selected`
                      : 'None'}
                  </p>
                </div>
              </div>
              {smartBrief?.requirements?.length > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-[#2A2D3A]">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Requirements:</p>
                  <div className="flex flex-wrap gap-2">
                    {smartBrief.requirements.map((req: string) => (
                      <span
                        key={req}
                        className="px-3 py-1 bg-[#2EE6A6]/10 border border-[#2EE6A6]/30 text-[#2EE6A6] text-xs font-medium rounded-full"
                      >
                        {req.replace('-', ' ')}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>

            {/* Cancellation Reason (if cancelled) */}
            {(booking.status === 'CANCELLED' || booking.status === 'REJECTED') &&
              booking.cancellationReason && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="bg-red-500/10 border border-red-500/30 rounded-xl p-6"
                >
                  <h2 className="text-lg font-bold text-red-500 mb-2">
                    {booking.status === 'CANCELLED' ? 'Cancellation' : 'Rejection'} Reason
                  </h2>
                  <p className="text-gray-300">{booking.cancellationReason}</p>
                </motion.div>
              )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Provider/Consumer Info */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6"
            >
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                {isProviderView ? 'Consumer' : 'Provider'}
              </h2>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-gray-900 dark:text-white">
                  <User className="w-4 h-4 text-[#FF6A3D]" />
                  <span>
                    {isProviderView
                      ? booking.consumer?.name || 'Consumer'
                      : booking.provider?.user?.name || 'Provider'}
                  </span>
                </div>
                {(isProviderView ? booking.consumer?.email : booking.provider?.user?.email) && (
                  <div className="flex items-center gap-2 text-gray-300 text-sm">
                    <Mail className="w-4 h-4 text-[#FF6A3D]" />
                    <span>
                      {isProviderView
                        ? booking.consumer.email
                        : booking.provider.user.email}
                    </span>
                  </div>
                )}
                {(isProviderView ? booking.consumer?.phoneNumber : booking.provider?.user?.phoneNumber) && (
                  <div className="flex items-center gap-2 text-gray-300 text-sm">
                    <Phone className="w-4 h-4 text-[#FF6A3D]" />
                    <span>
                      {isProviderView
                        ? booking.consumer.phoneNumber
                        : booking.provider.user.phoneNumber}
                    </span>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Payment Info */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl p-6"
            >
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Payment</h2>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-500 dark:text-gray-400">Amount</span>
                  <span className="text-xl font-bold text-[#FF6A3D]">
                    ₹{booking.totalAmount.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-500 dark:text-gray-400">Status</span>
                  <span
                    className={`font-semibold ${
                      booking.paymentStatus === 'PAID'
                        ? 'text-green-500'
                        : 'text-yellow-500'
                    }`}
                  >
                    {booking.paymentStatus}
                  </span>
                </div>
                {booking.paymentId && (
                  <div className="pt-3 border-t border-gray-200 dark:border-[#2A2D3A]">
                    <p className="text-xs text-gray-500">
                      Payment ID: {booking.paymentId}
                    </p>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="space-y-3"
            >
              {/* Provider Actions */}
              {isProviderView && (
                <>
                  {booking.status === 'PENDING' && (
                    <>
                      <button
                        onClick={handleAcceptBooking}
                        disabled={isAccepting}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#2EE6A6] hover:bg-[#26D399] text-[#0E0F12] font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isAccepting ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            Accepting...
                          </>
                        ) : (
                          <>
                            <CheckCircle className="w-5 h-5" />
                            Accept Booking
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => setShowRejectModal(true)}
                        disabled={isAccepting}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-500 font-semibold rounded-lg transition-colors border border-red-500/30"
                      >
                        <XCircle className="w-5 h-5" />
                        Reject Booking
                      </button>
                    </>
                  )}

                  {booking.status === 'ACCEPTED' && (
                    <>
                      <button
                        onClick={handleStartService}
                        disabled={isStarting}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#FF6A3D] hover:bg-[#FF7A4D] text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isStarting ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            Starting...
                          </>
                        ) : (
                          <>
                            <Play className="w-5 h-5" />
                            Start Service
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => setShowProviderCancelModal(true)}
                        disabled={isStarting}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-500 font-semibold rounded-lg transition-colors border border-red-500/30"
                      >
                        <XCircle className="w-5 h-5" />
                        Cancel Booking
                      </button>
                    </>
                  )}

                  {booking.status === 'IN_PROGRESS' && (
                    <button
                      onClick={handleCompleteService}
                      disabled={isCompleting}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#2EE6A6] hover:bg-[#26D399] text-[#0E0F12] font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isCompleting ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Completing...
                        </>
                      ) : (
                        <>
                          <Check className="w-5 h-5" />
                          Complete Service
                        </>
                      )}
                    </button>
                  )}
                </>
              )}

              {/* Consumer Actions */}
              {!isProviderView && (
                <>
                  {/* Pay Now Button - Show when payment is pending (APPROVED or ACCEPTED status) */}
                  {booking.paymentStatus === 'PENDING' && ['APPROVED', 'ACCEPTED'].includes(booking.status) && (
                    <button
                      onClick={handlePayNow}
                      disabled={isProcessingPayment}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#2EE6A6] hover:bg-[#26D399] text-[#0E0F12] font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isProcessingPayment ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          <CreditCard className="w-5 h-5" />
                          Proceed to Pay - ₹{booking.totalAmount.toLocaleString('en-IN')}
                        </>
                      )}
                    </button>
                  )}
                  
                  {booking.status === 'COMPLETED' && (
                    <>
                      <button
                        onClick={() => navigate(`/consumer/book/${booking.serviceId}`)}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#FF6A3D] hover:bg-[#FF7A4D] text-white font-semibold rounded-lg transition-colors"
                      >
                        <RotateCcw className="w-5 h-5" />
                        Book Again
                      </button>
                      {!booking.qualityAudit && (
                        <button
                          onClick={() => navigate(`/consumer/bookings/${booking.id}/audit`)}
                          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#2EE6A6] hover:bg-[#26D399] text-[#0E0F12] font-semibold rounded-lg transition-colors"
                        >
                          <Star className="w-5 h-5" />
                          Submit Review
                        </button>
                      )}
                    </>
                  )}
                  {['PENDING', 'ACCEPTED'].includes(booking.status) && (
                    <button
                      onClick={() => setShowCancelModal(true)}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-500 font-semibold rounded-lg transition-colors border border-red-500/30"
                    >
                      <XCircle className="w-5 h-5" />
                      Cancel Booking
                    </button>
                  )}
                </>
              )}
            </motion.div>
          </div>
        </div>
      </div>

      {/* Cancel Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl max-w-md w-full p-6"
          >
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Cancel Booking</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              Please provide a reason for cancellation:
            </p>
            <textarea
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Enter cancellation reason..."
              className="w-full px-4 py-3 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors resize-none"
              rows={4}
            />
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowCancelModal(false)}
                disabled={isCancelling}
                className="flex-1 px-4 py-3 bg-gray-100 dark:bg-[#1E2029] hover:bg-[#252834] text-white font-semibold rounded-lg transition-colors disabled:opacity-50"
              >
                Keep Booking
              </button>
              <button
                onClick={handleCancelBooking}
                disabled={isCancelling || !cancelReason.trim()}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg transition-colors disabled:opacity-50"
              >
                {isCancelling ? (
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

      {/* Reject Modal (Provider) */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl max-w-md w-full p-6"
          >
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Reject Booking</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              Please provide a reason for rejection:
            </p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Enter rejection reason..."
              className="w-full px-4 py-3 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors resize-none"
              rows={4}
            />
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowRejectModal(false)}
                disabled={isRejecting}
                className="flex-1 px-4 py-3 bg-gray-100 dark:bg-[#1E2029] hover:bg-[#252834] text-white font-semibold rounded-lg transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleRejectBooking}
                disabled={isRejecting || !rejectReason.trim()}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg transition-colors disabled:opacity-50"
              >
                {isRejecting ? (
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

      {/* Provider Cancel Modal */}
      {showProviderCancelModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-[#151821] border border-gray-200 dark:border-[#2A2D3A] rounded-xl max-w-md w-full p-6"
          >
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Cancel Booking</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              Please provide a reason for cancellation:
            </p>
            <textarea
              value={providerCancelReason}
              onChange={(e) => setProviderCancelReason(e.target.value)}
              placeholder="Enter cancellation reason..."
              className="w-full px-4 py-3 bg-gray-100 dark:bg-[#1E2029] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#FF6A3D] transition-colors resize-none"
              rows={4}
            />
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowProviderCancelModal(false)}
                disabled={isCancelling}
                className="flex-1 px-4 py-3 bg-gray-100 dark:bg-[#1E2029] hover:bg-[#252834] text-white font-semibold rounded-lg transition-colors disabled:opacity-50"
              >
                Keep Booking
              </button>
              <button
                onClick={handleProviderCancelBooking}
                disabled={isCancelling || !providerCancelReason.trim()}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg transition-colors disabled:opacity-50"
              >
                {isCancelling ? (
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

export default BookingDetailPage;
