import { useState } from 'react';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../../store/store';
import { acceptBooking, rejectBooking } from '../../store/slices/dashboardSlice';
import BaseWidget from '../dashboard/BaseWidget';
import Button from '../ui/Button';
import toast from 'react-hot-toast';

interface Booking {
  id: number;
  consumerName?: string;
  serviceName: string;
  date: string;
  time: string;
  amount: number;
}

interface PendingRequestsWidgetProps {
  requests: Booking[];
  isLoading?: boolean;
}

const PendingRequestsWidget = ({ requests, isLoading = false }: PendingRequestsWidgetProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [selectedBookingId, setSelectedBookingId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEmpty = !isLoading && requests.length === 0;

  const handleAccept = async (bookingId: number) => {
    try {
      await dispatch(acceptBooking({ bookingId })).unwrap();
      toast.success('Booking accepted successfully');
    } catch (error: any) {
      toast.error(error || 'Failed to accept booking');
    }
  };

  const handleRejectClick = (bookingId: number) => {
    setSelectedBookingId(bookingId);
    setShowRejectModal(true);
  };

  const handleRejectSubmit = async () => {
    if (!selectedBookingId || !rejectReason.trim()) {
      toast.error('Please provide a reason for rejection');
      return;
    }

    setIsSubmitting(true);
    try {
      await dispatch(rejectBooking({ bookingId: selectedBookingId, reason: rejectReason })).unwrap();
      toast.success('Booking rejected');
      setShowRejectModal(false);
      setRejectReason('');
      setSelectedBookingId(null);
    } catch (error: any) {
      toast.error(error || 'Failed to reject booking');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <BaseWidget
        title="Pending Requests"
        isLoading={isLoading}
        isEmpty={isEmpty}
        emptyMessage="No pending booking requests"
      >
        <div className="space-y-4">
          {requests.slice(0, 3).map((request) => (
            <div
              key={request.id}
              className="p-4 bg-gray-100 dark:bg-[#1E1F26] rounded-lg hover:bg-gray-200 dark:hover:bg-[#2A2D3A] transition-colors"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h4 className="text-gray-900 dark:text-white font-medium mb-1">{request.serviceName}</h4>
                  <p className="text-sm text-gray-500 dark:text-[#A1A1AA] mb-2">
                    Customer: {request.consumerName || 'N/A'}
                  </p>
                  <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-[#A1A1AA]">
                    <span>{request.date}</span>
                    <span>•</span>
                    <span>{request.time}</span>
                    <span>•</span>
                    <span className="text-[#2EE6A6] font-medium">₹{request.amount.toLocaleString()}</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => handleAccept(request.id)}
                  className="flex-1"
                >
                  Accept
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => handleRejectClick(request.id)}
                  className="flex-1"
                >
                  Reject
                </Button>
              </div>
            </div>
          ))}
        </div>
      </BaseWidget>

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-[#0F1014] border border-gray-200 dark:border-[#1E1F26] rounded-xl p-6 max-w-md w-full">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Reject Booking</h3>
            <p className="text-gray-500 dark:text-[#A1A1AA] text-sm mb-4">
              Please provide a reason for rejecting this booking request.
            </p>
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Enter rejection reason..."
              className="w-full px-4 py-3 bg-gray-100 dark:bg-[#1E1F26] border border-gray-200 dark:border-[#2A2D3A] rounded-lg text-white placeholder-[#52525B] focus:outline-none focus:border-[#FF6A3D] resize-none"
              rows={4}
            />
            <div className="flex gap-3 mt-4">
              <Button
                variant="secondary"
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectReason('');
                  setSelectedBookingId(null);
                }}
                className="flex-1"
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={handleRejectSubmit}
                className="flex-1"
                isLoading={isSubmitting}
              >
                Reject
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default PendingRequestsWidget;
